#!/usr/bin/env python3
"""Cipher Hold'em command line: the same cipher as the Cipher Hold'em app.

Every player has a private 16-character key. For each hand, the dealer turns a
player's two hole cards into two code words that are safe to say out loud or
text: without that player's key, every pair of cards is equally likely.

Commands
  keygen [-n COUNT]                         make new player keys
  check KEY                                 key-check words (must match the app)
  encode KEY GAME HAND CARD CARD            cards -> code words   (cards like As 10h Td 7c)
  decode KEY GAME HAND WORD WORD            code words -> cards   (word, first 3 letters, or 0-51)
  deal GAME HAND NAME=KEY [NAME=KEY ...]    shuffle, deal, print each player's code words
  sheet KEY GAME [--name NAME] [--hands N]  paper decoder sheet for one player
  verify GAME HAND SEAL SALT DECK           check a deck seal (DECK = 52 numbers, comma separated)

Cipher (version CH1)
  key      10 random bytes, written as 16 base32 characters (A-Z, 2-7)
  offsets  HMAC-SHA256(key, "CH1|GAME|HAND"); o1 = bytes[0:2] % 52, o2 = bytes[2:4] % 52
  card i   rank = i % 13 (0 = two ... 12 = ace), suit = i // 13 (clubs, diamonds, hearts, spades)
  code     lower card c1 -> (c1 + o1) % 52, higher card c2 -> (c2 + o2) % 52, shown as WORDS[n]
"""
import argparse, base64, hashlib, hmac, json, secrets, sys

WORDS = ["anchor", "apple", "banjo", "bison", "canyon", "cobra", "dolphin", "drum", "eagle", "ember",
         "falcon", "fiddle", "glacier", "guitar", "harbor", "hornet", "igloo", "island", "jaguar", "jungle",
         "kayak", "kettle", "lantern", "lemon", "maple", "meteor", "nectar", "nickel", "oasis", "orbit",
         "panda", "piano", "quartz", "quiver", "rocket", "ruby", "saddle", "summit", "tiger", "tulip",
         "umbrella", "unicorn", "velvet", "violin", "walrus", "willow", "xenon", "xylophone", "yacht", "yodel",
         "zebra", "zephyr"]
RANKS = "23456789TJQKA"
SUITS = "♣♦♥♠"
SUIT_LETTERS = "cdhs"
RANK_NAMES = ["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "jack", "queen", "king", "ace"]
SUIT_NAMES = ["clubs", "diamonds", "hearts", "spades"]


def norm(key):
    return key.upper().replace("-", "").replace(" ", "")


def key_bytes(key):
    k = norm(key)
    if len(k) != 16 or any(c not in "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567" for c in k):
        raise SystemExit("A key is 16 characters: letters A-Z and digits 2-7.")
    return base64.b32decode(k)


def new_key():
    return base64.b32encode(secrets.token_bytes(10)).decode()


def fmt_key(key):
    k = norm(key)
    return "-".join(k[i:i + 4] for i in range(0, len(k), 4))


def offsets(key, game, hand):
    d = hmac.new(key_bytes(key), f"CH1|{game.upper()}|{int(hand)}".encode(), hashlib.sha256).digest()
    return ((d[0] << 8) | d[1]) % 52, ((d[2] << 8) | d[3]) % 52


def encode(key, game, hand, c1, c2):
    a, b = sorted((c1, c2))
    o1, o2 = offsets(key, game, hand)
    return (a + o1) % 52, (b + o2) % 52


def decode(key, game, hand, w1, w2):
    o1, o2 = offsets(key, game, hand)
    a, b = (w1 - o1) % 52, (w2 - o2) % 52
    return a, b, a < b


def key_check(key):
    h = hashlib.sha256(("CH1-FP|" + norm(key)).encode()).hexdigest()
    return WORDS[int(h[0:4], 16) % 52] + "-" + WORDS[int(h[4:8], 16) % 52]


def card_txt(i):
    r = RANKS[i % 13]
    return ("10" if r == "T" else r) + SUITS[i // 13]


def card_say(i):
    return f"{RANK_NAMES[i % 13]} of {SUIT_NAMES[i // 13]}"


def parse_card(s):
    s = s.strip()
    if s.isdigit() and int(s) < 52:
        return int(s)
    r, su = s[:-1].upper(), s[-1].lower()
    r = "T" if r == "10" else r
    suit_map = {"c": 0, "d": 1, "h": 2, "s": 3, "♣": 0, "♦": 1, "♥": 2, "♠": 3}
    if r not in RANKS or su not in suit_map:
        raise SystemExit(f"Can't read card '{s}'. Use forms like As, 10h, Td, 7c.")
    return suit_map[su] * 13 + RANKS.index(r)


def parse_word(s):
    s = s.strip().lower()
    if s.isdigit() and int(s) < 52:
        return int(s)
    for i, w in enumerate(WORDS):
        if len(s) >= 3 and w[:3] == s[:3]:
            return i
    raise SystemExit(f"'{s}' isn't one of the 52 code words.")


def shuffled_deck():
    deck = list(range(52))
    for i in range(51, 0, -1):
        j = secrets.randbelow(i + 1)
        deck[i], deck[j] = deck[j], deck[i]
    return deck


def seal(game, hand, deck, salt):
    msg = f"CH1-SEAL|{game.upper()}|{int(hand)}|{','.join(map(str, deck))}|{salt}"
    return hashlib.sha256(msg.encode()).hexdigest()[:12]


def columns(items, n):
    per = -(-len(items) // n)
    rows = []
    for i in range(per):
        rows.append(" ".join(x.ljust(20) for j, x in enumerate(items) if j % per == i).rstrip())
    return "\n".join(rows)


def sheet(key, game, name="Player", hands=60):
    offs = [f"Hand {h:2d}: {a:2d} {b:2d}" for h in range(1, hands + 1) for a, b in [offsets(key, game, h)]]
    return (f"CIPHER HOLD'EM PAPER DECODER for {name}. Keep it private.\n"
            f"Game {game.upper()} · key check {key_check(key)}\n\n"
            "HOW TO DECODE: find the hand number below and its two offsets.\n"
            "Turn each code word into its number with the WORD list.\n"
            "Subtract the matching offset; if the result is below 0, add 52.\n"
            "Look both results up in the CARD list. The first card is always the lower number.\n\n"
            f"OFFSETS (first, second)\n{columns(offs, 3)}\n\n"
            f"WORDS\n{columns([f'{i:2d} {w}' for i, w in enumerate(WORDS)], 4)}\n\n"
            f"CARDS\n{columns([f'{i:2d} {card_txt(i)}' for i in range(52)], 4)}\n")


def main(argv=None):
    ap = argparse.ArgumentParser(prog="cipherholdem", description="Cipher Hold'em: encrypted hole cards for live poker.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("keygen"); p.add_argument("-n", "--count", type=int, default=1)
    p = sub.add_parser("check"); p.add_argument("key")
    p = sub.add_parser("encode"); p.add_argument("key"); p.add_argument("game"); p.add_argument("hand", type=int); p.add_argument("cards", nargs=2)
    p = sub.add_parser("decode"); p.add_argument("key"); p.add_argument("game"); p.add_argument("hand", type=int); p.add_argument("words", nargs=2)
    p = sub.add_parser("deal"); p.add_argument("game"); p.add_argument("hand", type=int); p.add_argument("players", nargs="+", help="NAME=KEY")
    p.add_argument("--json", action="store_true", help="also print the private deck record as JSON")
    p = sub.add_parser("sheet"); p.add_argument("key"); p.add_argument("game"); p.add_argument("--name", default="Player"); p.add_argument("--hands", type=int, default=60)
    p = sub.add_parser("verify"); p.add_argument("game"); p.add_argument("hand", type=int); p.add_argument("seal"); p.add_argument("salt"); p.add_argument("deck")
    a = ap.parse_args(argv)

    if a.cmd == "keygen":
        for _ in range(a.count):
            k = new_key()
            print(f"{fmt_key(k)}   key check: {key_check(k)}")
    elif a.cmd == "check":
        key_bytes(a.key)
        print(key_check(a.key))
    elif a.cmd == "encode":
        w1, w2 = encode(a.key, a.game, a.hand, parse_card(a.cards[0]), parse_card(a.cards[1]))
        print(f"{WORDS[w1]} {WORDS[w2]}")
    elif a.cmd == "decode":
        c1, c2, ok = decode(a.key, a.game, a.hand, parse_word(a.words[0]), parse_word(a.words[1]))
        if not ok:
            raise SystemExit("Those words don't match this key for that game and hand.")
        print(f"{card_txt(c1)} {card_txt(c2)}   ({card_say(c1)}, {card_say(c2)})")
    elif a.cmd == "deal":
        players = []
        for item in a.players:
            name, _, key = item.partition("=")
            key_bytes(key)
            players.append((name, key))
        deck, salt = shuffled_deck(), secrets.token_hex(8)
        holes = {name: [deck[i], deck[i + len(players)]] for i, (name, _) in enumerate(players)}
        print(f"Game {a.game.upper()} · hand {a.hand} · deck seal {seal(a.game, a.hand, deck, salt)}")
        for name, key in players:
            w1, w2 = encode(key, a.game, a.hand, *holes[name])
            print(f"  {name}: {WORDS[w1]} {WORDS[w2]}")
        if a.json:
            print(json.dumps({"game": a.game.upper(), "hand": a.hand, "salt": salt, "deck": deck,
                              "holes": {n: [card_txt(c) for c in h] for n, h in holes.items()}}))
    elif a.cmd == "sheet":
        key_bytes(a.key)
        sys.stdout.write(sheet(a.key, a.game, a.name, a.hands))
    elif a.cmd == "verify":
        deck = [int(x) for x in a.deck.split(",")]
        if sorted(deck) != list(range(52)):
            raise SystemExit("DECK must list each number 0-51 exactly once.")
        good = seal(a.game, a.hand, deck, a.salt) == a.seal.lower()
        print("Seal matches: this deck was fixed before the hand was dealt." if good else "Seal does NOT match.")
        return 0 if good else 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
