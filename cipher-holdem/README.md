# Cipher Hold'em

Texas hold'em where one phone deals, and each player's two hole cards become two code words that are safe to say out loud or text. Only that player's key turns the words back into cards.

## How a game runs

1. **Dealer:** add each player. The app makes them a private 16-character key and shows it once. They type it into **Decode my hand** on their own phone (optionally with a PIN, so the key needs the phone and the PIN). The key-check words on both screens must match.
2. **Deal hand.** Each seat shows two code words, like `lantern violet`. Tap **Read aloud**, **Read all codes**, or **Text it**.
3. **Player:** enter the game code, hand number and the two words. The cards show on that phone only, and hide again after 30 seconds.
4. Flop, turn and river are public and can be read aloud. **Showdown** ranks the hands still in.
5. **Buy-ins and spending limit** refuses a buy-in that would put anyone over the night's maximum.
6. No phone? **Paper decoder** makes a private sheet that decodes by hand.

## Why bystanders can't decode

For each hand, the player's key and the hand number produce two secret offsets (HMAC-SHA256). The words are the cards shifted by those offsets, modulo 52. Without the key every pair of cards is equally likely, so hearing the words gives nothing away. Each hand gets fresh offsets. A **deck seal** (SHA-256 of the shuffled deck and a salt) is shown when the hand is dealt, so the deck can be checked afterwards.

## CLI

```
python3 cipherholdem.py keygen -n 4
python3 cipherholdem.py encode KEY K7QA 3 As Kd     # -> two code words
python3 cipherholdem.py decode KEY K7QA 3 lantern violet
python3 cipherholdem.py deal K7QA 1 Maya=KEY Sam=KEY --json
python3 cipherholdem.py sheet KEY K7QA --name Maya
python3 cipherholdem.py verify K7QA 1 SEAL SALT 0,1,2,...
```

The CLI and the app use the same cipher (CH1), so either can encode or decode for the other.
