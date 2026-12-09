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
        self.current_word = ""
        self.current_player = self.starting_player

    def get_state(self):
        return {
            "current_word": self.current_word,
            "current_player": self.current_player,
            "points": self.points
        }

    def add_letter(self, letter):
        if len(letter) != 1 or not letter.isalpha():
            raise ValueError("Enter exactly one letter.")

        self.current_word += letter.lower()

        if len(self.current_word) >= 4 and self.current_word in self.spell:
            winner = 3 - self.current_player
            self.points[winner] += 1

            return {
                "round_over": True,
                "message": f"Player {self.current_player} loses! "
                           f"{self.current_word} is a valid word."
            }

        self.current_player = 3 - self.current_player

        return {"round_over": False}

    def challenge(self, word):
        word = word.lower().strip()

        if not word.startswith(self.current_word) or word not in self.spell:
            self.points[self.current_player] += 1
            message = "Challenge successful!"
        else:
            self.points[3 - self.current_player] += 1
            message = "Challenge failed!"

        return {
            "round_over": True,
            "message": message
        }

    def end_round(self):
        next_player = 3 - self.starting_player
        self.reset_round(next_player)
