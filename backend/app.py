
from flask import Flask, jsonify, request
from game import GhostGame
from flask_socketio import SocketIO, join_room, emit
from flask_cors import CORS
import string
import secrets

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])

game = GhostGame()
rooms = {}

socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    logger=True,
    engineio_logger=True
)

@app.route("/")
def index():
    return "Game server is running"


@app.route("/api/state", methods=["GET"])
def get_state():
    return jsonify(game.get_state())

@app.route("/api/rooms", methods=["POST"])
def create_room():
    characters = string.ascii_uppercase + string.digits
    room_code = ''.join(secrets.choice(characters) for _ in range(5))
    while room_code in rooms:
        room_code = ''.join(secrets.choice(characters) for _ in range(5))

    rooms[room_code] = {
        "game": GhostGame(),
        "players": set()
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


@app.route("/api/letter", methods=["POST"])
def add_letter():
    data = request.json

    try:
        result = game.add_letter(data.get("letter", ""))
        return jsonify({
            **result,
            "state": game.get_state()
        })
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/challenge", methods=["POST"])
def challenge():
    data = request.json

    result = game.challenge(data.get("word", ""))

    return jsonify({
        **result,
        "state": game.get_state()
    })


@app.route("/api/restart", methods=["POST"])
def restart():
    game.reset_round()
    return jsonify(game.get_state())

@socketio.on("connect")
def handle_connect():
    print("Player connected")

@socketio.on("disconnect")
def handle_disconnect(reason=None):
    sid = request.sid

    for room_code, room in rooms.items():
        players = room["players"]

        if sid in players:
            players.remove(sid)

            emit("player_count", {
                "count": len(players)
            }, to=room_code)

            print("Player left room ", room_code)
            break

@socketio.on("join_room")
def handle_join_room(data):
    room_code = data.get("room_code", "").upper()

    if room_code not in rooms:
        emit("room_error", {"error": "Room not found."})
        return

    room = rooms[room_code]
    players = room["players"]

    if request.sid not in players and len(players) >= 2:
        emit("room_error", {"error": "Room is full."})
        return

    join_room(room_code)
    players.add(request.sid)

    emit("room_joined", {
        "room_code": room_code
    })
    emit("player_count", {
        "count": len(players)
    }, to=room_code)



if __name__ == "__main__":
    socketio.run(
        app, 
        debug=True, 
        port=5001
    );
    #app.run(debug=True, port=5000)
