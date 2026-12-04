
from spellchecker import SpellChecker


class GhostGame:
    def __init__(self):
        self.spell = SpellChecker()
        self.points = {1: 0, 2: 0}
        self.reset_round()

    def reset_round(self):
        self.currentword = ""
        self.playernum = 1

    def get_state(self):
        return {
            "currentword": self.currentword,
            "playernum": self.playernum,
            "points": self.points
        }

    def add_letter(self, letter):
        if len(letter) != 1 or not letter.isalpha():
            raise ValueError("Enter exactly one letter.")

        self.currentword += letter.lower()

        if len(self.currentword) >= 4 and self.currentword in self.spell:
            winner = 3 - self.playernum
            self.points[winner] += 1

            return {
                "round_over": True,
                "message": f"Player {self.playernum} loses! "
                           f"{self.currentword} is a valid word."
            }

        self.playernum = 3 - self.playernum

        return {"round_over": False}

    def challenge(self, word):
        word = word.lower().strip()

        if not word.startswith(self.currentword) or word not in self.spell:
            self.points[self.playernum] += 1
            message = "Challenge successful!"
        else:
            self.points[3 - self.playernum] += 1
            message = "Challenge failed!"

        return {
            "round_over": True,
            "message": message
        }
