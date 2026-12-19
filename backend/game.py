from tracemalloc import start

from spellchecker import SpellChecker

class GhostGame:
    def __init__(self):
        self.spell = SpellChecker()
        self.points = {1: 0, 2: 0}
        self.starting_player = 1
        self.reset_round()

    def reset_round(self, starting_player=None):
        if starting_player is not None:
            self.starting_player = starting_player
        self.reason = None
        self.current_word = ""
        self.current_player = self.starting_player

    def get_state(self):
        return {
            "current_word": self.current_word,
            "current_player": self.current_player,
            "points": self.points,
            "reason": self.reason
        }

    def add_letter(self, letter):
        if len(letter) != 1 or not letter.isalpha():
            raise ValueError("Please only enter alphabetical characters")

        self.current_word += letter.lower()

        if len(self.current_word) >= 5 and self.current_word in self.spell:
            winner = 3 - self.current_player
            self.points[winner] += 1
            self.reason = "completion"

            return {
                "round_over": True,
                "winner": 3 - self.current_player
            }

        self.current_player = 3 - self.current_player

        return {"round_over": False}

    def challenge(self, word):
        word = word.lower().strip()

        if not word.startswith(self.current_word) or word not in self.spell:
            self.points[self.current_player] += 1
            winner = self.current_player

        else:
            self.points[3 - self.current_player] += 1
            winner = 3 - self.current_player

        self.reason = "challenge"
        return {
            "round_over": True,
            "winner": winner,
        }

    def timeout(self):
        winner = 3 - self.current_player
        self.points[winner] += 1

        if self.reason is None:
            self.reason = "timeout"
        return {
            "round_over": True,
            "winner": winner
        }

    def end_round(self):
        next_player = 3 - self.starting_player
        self.reset_round(next_player)
