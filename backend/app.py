
from flask import Flask, jsonify, request
from game import GhostGame

app = Flask(__name__)

game = GhostGame()


@app.route("/api/state", methods=["GET"])
def get_state():
    return jsonify(game.get_state())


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


if __name__ == "__main__":
    app.run(debug=True, port=5000)
