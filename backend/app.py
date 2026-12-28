from flask import Flask, jsonify
from game import GhostGame
from flask_socketio import SocketIO, join_room, emit, leave_room
from flask_cors import CORS
import string
import secrets
import time
import math
import os
from typing import TYPE_CHECKING

if TYPE_CHECKING: # fixes vscode flagging it as a typeError >.<
    from flask import Request as _Request
    class Request(_Request):
        sid: str
    request: Request
else:
    from flask import request

app = Flask(__name__)
cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173"
    ).split(",")
    if origin.strip()
]
CORS(app, origins=cors_origins)

rooms = {}
TURN_TIME = 20

socketio = SocketIO(
    app,
    cors_allowed_origins=cors_origins,
    logger=os.getenv("SOCKET_LOGGING", "false").lower() == "true",
    engineio_logger=os.getenv("SOCKET_LOGGING", "false").lower() == "true"
)

def start_turn_timer(room_code):
    room = rooms.get(room_code)
    if not room: return

    room["timer_id"] += 1
    timer_id = room["timer_id"]

    room["turn_deadline"] = time.time() + TURN_TIME

    socketio.emit("timer_update", {
        "remaining": TURN_TIME
    }, to=room_code)

    socketio.start_background_task(
        check_turn_timer, room_code, timer_id
    )

def check_turn_timer(room_code, timer_id):
    while True:
        socketio.sleep(1)

        room = rooms.get(room_code)
        if not room or room["timer_id"] != timer_id:
            return

        remaining = room["turn_deadline"] - time.time()
        if remaining <= 0:
            game = room["game"]
            result = game.timeout()
            socketio.emit("game_update", {
                "state": game.get_state(),
                "round_over": result["round_over"],
                "winner": result["winner"]
            }, to=room_code)
            return

        socketio.emit("timer_update", {
            "remaining": max(0, math.ceil(remaining))
        }, to=room_code)

@app.route("/")
def index():
    return "Game server is running"

@app.route("/api/rooms/<room_code>/state", methods=['GET'])
def get_room_state(room_code):
    room_code = room_code.upper()
    if room_code not in rooms:
        return jsonify({"error": "Room not found"}), 404

    return rooms[room_code]["game"].get_state()

@app.route("/api/rooms", methods=["POST"])
def create_room():
    characters = string.ascii_uppercase + string.digits
    room_code = ''.join(secrets.choice(characters) for _ in range(5))
    while room_code in rooms:
        room_code = ''.join(secrets.choice(characters) for _ in range(5))

    rooms[room_code] = {
        "game": GhostGame(),
        "players": {},
        "ready_players": set(),
        "turn_deadline": None,
        "timer_id": 0
    }
    return jsonify({
        "room_code": room_code
    })

@app.route("/api/rooms/<room_code>", methods=["GET"])
def check_room(room_code):
    room_code = room_code.upper()
    if room_code not in rooms:
        return jsonify({"error": "Room not found"}), 404

    return jsonify({
        "room_code": room_code,
        "exists": True
    }), 200


@app.route("/api/rooms/<room_code>/letter", methods=["POST"])
def add_letter(room_code):
    room_code = room_code.upper()
    if room_code not in rooms:
            return jsonify({"error": "Room not found"}), 404

    game = rooms[room_code]["game"]

    data = request.json

    player_id = data.get("player_id")
    players = rooms[room_code]["players"]
    if player_id not in players:
        return jsonify({"error": "You are not in this room."}), 403
    if players[player_id] != game.current_player:
        return jsonify({"error": "It is not your turn."}), 403
    
    try:
        result = game.add_letter(data.get("letter", ""))
        socketio.emit("game_update", {
            "state": game.get_state(),
            "round_over": result["round_over"],
            "winner": result["winner"] if result["round_over"] else None
        }, to=room_code)

        start_turn_timer(room_code)

        return jsonify({
            **result,
            "state": game.get_state(),
        })
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

@app.route("/api/rooms/<room_code>/challenge", methods=["POST"])
def challenge(room_code):
    room_code = room_code.upper()
    if room_code not in rooms:
            return jsonify({"error": "Room not found"}), 404

    game = rooms[room_code]["game"]
    data = request.json

    player_id = data.get("player_id")
    players = rooms[room_code]["players"]
    if player_id not in players:
        return jsonify({"error": "You are not in this room."}), 403

    try:
        result = game.challenge(data.get("word", ""))
        socketio.emit("game_update", {
            "state": game.get_state(),
            "round_over": result["round_over"],
            "winner": result["winner"],
            "word": data.get("word", "")
        }, to=room_code)
        return jsonify({
            **result,
            "state": game.get_state()
        })
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

@socketio.on("disconnect")
def handle_disconnect(reason=None):
    for room_code, room in rooms.items():
        players = room["players"]

        if request.sid in players:
            del players[request.sid]

            emit("player_count", {
                "count": len(players)
            }, to=room_code)

            print("Player left room ", room_code)

            if len(players) == 0:
                del rooms[room_code]
                print("Room deleted:", room_code)
    
            break

@socketio.on("leave_room")
def handle_leave_room(data):
    room_code = data.get("room_code", "").upper()

    if not room_code or room_code not in rooms:
        return

    room = rooms[room_code]

    if request.sid in room["players"]:
        del room["players"][request.sid]

    leave_room(room_code)

    if len(room["players"]) == 0:
        del rooms[room_code]
        print("Room deleted:", room_code)
    else:
        socketio.emit("player_count", {
            "count": len(room["players"])
        }, to=room_code)

@socketio.on("join_room")
def handle_join_room(data):
    room_code = data.get("room_code", "").upper()
    if room_code not in rooms:
        emit("room_error", {"error": "Room not found."})
        return

    room = rooms[room_code]
    players = room["players"]

    if request.sid not in players:
        if len(players) >= 2:
            emit("room_error", {"error": "Room is full."})
            return

        players[request.sid] = len(players) + 1

    join_room(room_code)

    emit("room_joined", {
        "room_code": room_code,
        "player_number": players[request.sid]
    })
    emit("player_count", {
        "count": len(players)
    }, to=room_code)

    if len(players) == 2:
        start_turn_timer(room_code)

@socketio.on("play_again")
def handle_play_again(data):
    room_code = data.get("room_code", "").upper()
    room = rooms.get(room_code)

    if not room:
        emit("room_error", {"error": "Failed to find room."})
        return

    if request.sid not in room["players"]:
        emit("player_error", {"error": "Failed to find player."})
        return

    room["ready_players"].add(request.sid)

    ready_count = len(room["ready_players"])

    socketio.emit("players_ready", {
        "ready_count": ready_count,
    }, to=room_code)

    if ready_count == 2:
        room["ready_players"].clear()
        room["game"].end_round()
        socketio.emit("game_update", {
            "state": room["game"].get_state(),
            "round_restarted": True
        }, to=room_code)
        start_turn_timer(room_code)

@socketio.on("reset_timer")
def reset_timer(data):
    room_code = data.get("room_code", "").upper()
    start_turn_timer(room_code)

@socketio.on("challenge")
def handle_challenge(data):
    room_code = data.get("room_code", "").upper()

    emit("challenge", {
        "challenger": data.get("challenger"),
        "word": data.get("word", "")
    }, to=room_code);

if __name__ == "__main__":
    socketio.run(
        app, 
        debug=os.getenv("FLASK_DEBUG", "false").lower() == "true",
        use_reloader=False,
        port=int(os.getenv("PORT", "5001"))
    );
