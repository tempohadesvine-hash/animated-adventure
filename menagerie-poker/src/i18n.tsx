// Labels in English, French and Spanish. Keys are the English text; anything missing falls back to English.
import type { ReactNode } from 'react';
import { useStore } from './state/store';

export type Lang = 'en' | 'fr' | 'es';
export const LANGS: { v: Lang; label: string }[] = [{ v: 'en', label: 'English' }, { v: 'fr', label: 'Français' }, { v: 'es', label: 'Español' }];

// English | French | Spanish
const TABLE = `
Map|Carte|Mapa
Flop|Flop|Flop
Hand|Main|Mano
Players|Joueurs|Jugadores
Practice|Exercice|Práctica
History|Historique|Historial
Watch|Montre|Reloj
Animals|Animaux|Animales
Haptics|Vibrations|Vibración
Clubs|Trèfles|Tréboles
Diamonds|Carreaux|Diamantes
Hearts|Cœurs|Corazones
Spades|Piques|Picas
Language|Langue|Idioma
Tutorials|Tutoriels|Tutoriales
ILLUSTRATIVE|EXEMPLE|EJEMPLO
COMPUTED|CALCULÉ|CALCULADO
APPROX|APPROX.|APROX.
VERIFIED|VÉRIFIÉ|VERIFICADO
Strategy labels: COMPUTED = in-app Monte Carlo · APPROX = published heuristic · ILLUSTRATIVE = example thresholds. No GTO solutions are included.|CALCULÉ = simulation dans l'appli · APPROX. = règle publiée · EXEMPLE = seuils d'exemple. Aucune solution GTO n'est incluse.|CALCULADO = simulación en la app · APROX. = regla publicada · EJEMPLO = umbrales de ejemplo. No incluye soluciones GTO.
Before the flop · what to do with each hand|Avant le flop · quoi faire avec chaque main|Antes del flop · qué hacer con cada mano
View|Affichage|Vista
One chart|Un seul tableau|Una sola tabla
Tile map|Carte en tuiles|Mapa de bloques
Chen score|Score de Chen|Puntos de Chen
Equity vs random|Équité contre hasard|Equidad contra azar
Position|Position|Posición
Stack depth|Taille du tapis|Tamaño del stack
Scenario|Situation|Situación
Open|Ouvrir|Abrir
vs Open|Contre ouverture|Contra apertura
Push/Fold|Tapis ou rien|All in o nada
Raise|Relancer|Subir
3-bet|Surrelancer|Resubir
Call|Suivre|Igualar
All in|Tapis|All in
Fold|Se coucher|Retirarse
Bet|Miser|Apostar
Check|Parole|Pasar
Grass|Herbe|Hierba
Fire|Feu|Fuego
Water|Eau|Agua
Treasure|Trésor|Tesoro
Wall|Mur|Muro
Sand|Sable|Arena
open ground, walk in|la voie est libre, on avance|camino libre, avanza
attack back|on contre-attaque|contraataca
wade in, stay cheap|on entre sans payer trop cher|entra sin pagar mucho
everything on this one|on mise tout|todo a esta
blocked, turn back|bloqué, demi-tour|bloqueado, vuelve atrás
wait for free|on attend gratuitement|espera gratis
of hands|des mains|de las manos
Same suit, above the pairs|Même couleur, au-dessus des paires|Mismo palo, encima de las parejas
Mixed suits, below the pairs. White dots mark pairs. Tap a tile to name it.|Couleurs différentes, sous les paires. Les points blancs marquent les paires. Touche une tuile pour voir son nom.|Palos distintos, debajo de las parejas. Los puntos blancos marcan las parejas. Toca un bloque para ver su nombre.
BB never opens: if everyone folds, the blind wins.|La grosse blinde n'ouvre jamais : si tout le monde se couche, elle gagne.|La ciega grande nunca abre: si todos se retiran, gana.
Push/fold is only modelled at 10–20bb.|Tapis ou rien n'est prévu qu'à 10–20 bb.|All in o nada solo existe con 10–20 bb.
Darker = higher Chen score (−1 … 20)|Plus coloré = meilleur score de Chen (−1 … 20)|Más color = más puntos de Chen (−1 … 20)
Hand · {h}|Main · {h}|Mano · {h}
Show the answer for {h}|Voir la réponse pour {h}|Ver la respuesta para {h}
Fold from every seat|Se coucher à toutes les positions|Retirarse en todas las posiciones
Combos|Combinaisons|Combinaciones
Eq. vs random|Éq. contre hasard|Eq. contra azar
compute|calculer|calcular
Chen-score thresholds|Seuils du score de Chen|Umbrales de puntos de Chen
Hand scores follow the published Chen formula. The position/stack cut-offs are hand-tuned examples, not solver results. Replace with your own data for real study.|Les scores suivent la formule publiée de Chen. Les seuils par position et tapis sont des exemples, pas des résultats de solveur. Remplace-les par tes données pour étudier sérieusement.|Los puntos siguen la fórmula publicada de Chen. Los límites por posición y stack son ejemplos, no resultados de un solver. Cámbialos por tus datos para estudiar en serio.
Everyone before you folded. The color is the **earliest seat** you raise from. Brighter means stronger.|Tout le monde avant toi s'est couché. La couleur donne la **première position** d'où tu relances. Plus c'est clair, plus la main est forte.|Todos antes que tú se retiraron. El color es la **primera posición** desde la que subes. Más claro es más fuerte.
Color key|Légende des couleurs|Clave de colores
Any seat|Toutes les positions|Cualquier posición
Middle seat or later|Milieu ou après|Media o después
Cutoff or later|Cutoff ou après|Cutoff o después
Button or small blind|Bouton ou petite blinde|Botón o ciega pequeña
Button only|Bouton seulement|Solo el botón
the strongest hands|les mains les plus fortes|las manos más fuertes
not the first seat|pas la première position|no la primera posición
cutoff, button, small blind|cutoff, bouton, petite blinde|cutoff, botón, ciega pequeña
the last two|les deux dernières|las dos últimas
you act last after the flop|tu parles en dernier après le flop|hablas al final después del flop
from every seat|à toutes les positions|en todas las posiciones
Covered, tap to show|Caché, touche pour voir|Tapado, toca para ver
covered|cachée|tapada
Cover all and test me|Tout cacher et me tester|Tapar todo y probarme
Show all|Tout montrer|Mostrar todo
Tap any hand to cover or show it|Touche une main pour la cacher ou la montrer|Toca una mano para taparla o verla
Show emoji|Montrer les emojis|Mostrar emojis
Show hand names|Montrer les noms des mains|Mostrar nombres de manos
Pairs run down the middle. Same suit (s) is above them, mixed suits (o) below. The big blind is left out, because nobody opens from there.|Les paires sont sur la diagonale. Même couleur (s) au-dessus, couleurs différentes (o) en dessous. La grosse blinde n'y est pas, car on n'ouvre jamais de là.|Las parejas van en diagonal. Mismo palo (s) encima, palos distintos (o) debajo. La ciega grande no aparece, porque nadie abre desde ahí.
1 · The cards|1 · Les cartes|1 · Las cartas
2 · The money|2 · L'argent|2 · El dinero
3 · What would you do?|3 · Que ferais-tu ?|3 · ¿Qué harías?
Turn|Turn|Turn
River|River|River
Pick the flop|Choisis le flop|Elige el flop
Your two cards|Tes deux cartes|Tus dos cartas
Shared cards: 3 flop, 4 turn, 5 river|Cartes communes : 3 au flop, 4 au turn, 5 à la river|Cartas comunes: 3 en el flop, 4 en el turn, 5 en el river
Pot now, with their bet ({c})|Pot actuel, avec leur mise ({c})|Bote actual, con su apuesta ({c})
You must add ({c}, 0 if no bet)|Tu dois ajouter ({c}, 0 si aucune mise)|Debes poner ({c}, 0 si no hay apuesta)
Opponents still in|Adversaires encore en jeu|Rivales que siguen
What hands do they play?|Quelles mains jouent-ils ?|¿Qué manos juegan?
Opponent hands|Mains adverses|Manos rivales
Any two|Tout|Cualquiera
Loose|Large|Amplio
Normal|Normal|Normal
Tight|Serré|Cerrado
That matches your pick.|C'est aussi ton choix.|Coincide con tu elección.
Close call, so your pick is fine too.|C'est serré, donc ton choix est bon aussi.|Está muy justo, así que tu elección también vale.
You picked: {m}.|Tu as choisi : {m}.|Elegiste: {m}.
Your chance to win|Tes chances de gagner|Tu probabilidad de ganar
Chance you need to call|Chances requises pour suivre|Probabilidad necesaria para igualar
Strong enough to raise|Assez fort pour relancer|Fuerte para subir
Strong enough to bet|Assez fort pour miser|Fuerte para apostar
Price|Prix|Precio
A call is worth about **{v}** on average, if there's no more betting.|Suivre rapporte environ **{v}** en moyenne, s'il n'y a plus de mises.|Igualar vale unos **{v}** de media, si no hay más apuestas.
Checking is free, so folding is never right here.|Parole est gratuit, donc se coucher n'est jamais le bon choix ici.|Pasar es gratis, así que retirarse nunca es correcto aquí.
**{n}** unseen cards give you a better kind of hand. Quick guess: {n} × {k} = about {p}% to hit. Hitting doesn't always win.|**{n}** cartes inconnues améliorent ta main. Estimation : {n} × {k} = environ {p} % de chances d'en toucher une. La toucher ne fait pas toujours gagner.|**{n}** cartas sin ver mejoran tu mano. Cálculo rápido: {n} × {k} = cerca de {p}% de acertar. Acertar no siempre gana.
6,000 random finishes, ±{e}.|6 000 fins au hasard, ±{e}.|6000 finales al azar, ±{e}.
The move is a rule of thumb. It leaves out bluffs, position and later bets, and isn't GTO.|Le coup suit une règle simple. Il ignore les bluffs, la position et les mises suivantes, et ce n'est pas du GTO.|La jugada sigue una regla simple. No cuenta faroles, posición ni apuestas futuras, y no es GTO.
Hide the answer|Cacher la réponse|Ocultar la respuesta
For practice and finished hands. In a live game, use it only if everyone at the table agrees. Your loss limit is {l}, set in History.|Pour l'exercice et les mains terminées. En vraie partie, utilise-le seulement si toute la table est d'accord. Ta limite de perte est de {l}, réglée dans Historique.|Para practicar y para manos terminadas. En una partida real, úsalo solo si toda la mesa está de acuerdo. Tu límite de pérdida es {l}, se cambia en Historial.
Enter the pot as a number above 0.|Écris le pot avec un nombre plus grand que 0.|Escribe el bote con un número mayor que 0.
The pot has to include the bet you are facing, so it is bigger than the amount to call.|Le pot doit inclure la mise adverse, donc il dépasse le montant à suivre.|El bote debe incluir la apuesta rival, así que es mayor que lo que hay que igualar.
Pick your two cards.|Choisis tes deux cartes.|Elige tus dos cartas.
Pick 3 cards for the flop, 4 for the turn or 5 for the river.|Choisis 3 cartes pour le flop, 4 pour le turn ou 5 pour la river.|Elige 3 cartas para el flop, 4 para el turn o 5 para el river.
The same card is picked twice.|La même carte est choisie deux fois.|La misma carta está elegida dos veces.
Scan my cards|Scanner mes cartes|Escanear mis cartas
Scan the board|Scanner le tableau|Escanear la mesa
Take or choose a photo: my cards|Prendre ou choisir une photo : mes cartes|Tomar o elegir foto: mis cartas
Take or choose a photo: board|Prendre ou choisir une photo : tableau|Tomar o elegir foto: mesa
Take photo|Prendre la photo|Tomar foto
Turn camera off|Éteindre la caméra|Apagar cámara
Camera is on. Fit your two cards in the picture.|La caméra est active. Cadre tes deux cartes.|La cámara está encendida. Encuadra tus dos cartas.
Camera is on. Fit the shared cards in the picture.|La caméra est active. Cadre les cartes communes.|La cámara está encendida. Encuadra las cartas comunes.
Photos go to Claude to be read, which counts toward your usage. The app does not save them.|Les photos sont lues par Claude, ce qui compte dans ton utilisation. L'appli ne les garde pas.|Claude lee las fotos, y eso cuenta en tu uso. La app no las guarda.
Card scanning works when you open this app in Claude. Here, tap the cards in below.|Le scan fonctionne quand tu ouvres l'appli dans Claude. Ici, touche les cartes ci-dessous.|El escaneo funciona al abrir la app en Claude. Aquí, toca las cartas de abajo.
The live camera is not available here. Take or choose a photo instead.|La caméra en direct n'est pas disponible ici. Prends ou choisis plutôt une photo.|La cámara en vivo no está disponible aquí. Toma o elige una foto.
Reading the cards…|Lecture des cartes…|Leyendo las cartas…
I could not read any cards. Try again closer, with less glare.|Aucune carte lisible. Réessaie de plus près, avec moins de reflets.|No pude leer ninguna carta. Acércate más y evita los reflejos.
Read {c}. Check them, and tap the grid to fix any mistake.|Lu : {c}. Vérifie, et touche la grille pour corriger.|Leí {c}. Revísalas y toca la tabla para corregir.
Too many scans for now. Wait a bit or tap the cards in.|Trop de scans pour l'instant. Attends un peu ou touche les cartes.|Demasiados escaneos por ahora. Espera un poco o toca las cartas.
Scanning needs your permission to ask Claude. You can still tap the cards in.|Le scan a besoin de ta permission pour demander à Claude. Tu peux toujours toucher les cartes.|El escaneo necesita tu permiso para preguntar a Claude. Aún puedes tocar las cartas.
The scan did not work. Try again or tap the cards in.|Le scan n'a pas marché. Réessaie ou touche les cartes.|El escaneo falló. Prueba otra vez o toca las cartas.
That picture would not open. Try a JPEG or PNG.|Cette image ne s'ouvre pas. Essaie un JPEG ou un PNG.|Esa imagen no se abre. Prueba con JPEG o PNG.
Random|Au hasard|Al azar
Clear|Effacer|Borrar
Keys: rank + c/d/h/s · ⌫ undo|Touches : valeur + c/d/h/s · ⌫ annuler|Teclas: valor + c/d/h/s · ⌫ deshacer
{a}/{b} picked|{a}/{b} choisies|{a}/{b} elegidas
New here? Six short lessons teach you the chart and the math.|Nouveau ici ? Six courtes leçons t'apprennent le tableau et les calculs.|¿Primera vez? Seis lecciones cortas te enseñan la tabla y las cuentas.
Start the tutorials|Commencer les tutoriels|Empezar los tutoriales
Not now|Pas maintenant|Ahora no
Close|Fermer|Cerrar
Back to the lessons|Retour aux leçons|Volver a las lecciones
Next lesson|Leçon suivante|Siguiente lección
Try it in the app|Essayer dans l'appli|Probar en la app
{a} of {b} done|{a} sur {b} terminées|{a} de {b} hechas
Done|Terminée|Hecha
Right.|Exact.|Correcto.
Not quite.|Pas tout à fait.|No exactamente.
Read the chart|Lire le tableau|Leer la tabla
Each square is a starting hand. **AKs** means ace and king of the same suit. **AKo** means different suits. **AA** is a pair.|Chaque case est une main de départ. **AKs** veut dire as et roi de la même couleur. **AKo**, de couleurs différentes. **AA** est une paire.|Cada casilla es una mano inicial. **AKs** es as y rey del mismo palo. **AKo**, de palos distintos. **AA** es una pareja.
Pairs run down the middle. Same suit is above them, mixed suits are below.|Les paires sont sur la diagonale. Même couleur au-dessus, couleurs différentes en dessous.|Las parejas van en diagonal. Mismo palo encima, palos distintos debajo.
You hold a queen and a jack of different suits. Which square?|Tu as une dame et un valet de couleurs différentes. Quelle case ?|Tienes una reina y una jota de palos distintos. ¿Qué casilla?
The o means mixed suits, so it's QJo.|Le o veut dire couleurs différentes, donc QJo.|La o significa palos distintos, así que es QJo.
Know your seat|Connaître sa position|Conoce tu posición
Before the flop, the order is: first seat (UTG), middle (MP), cutoff (CO), button (BTN), small blind (SB), big blind (BB).|Avant le flop, l'ordre est : première position (UTG), milieu (MP), cutoff (CO), bouton (BTN), petite blinde (SB), grosse blinde (BB).|Antes del flop, el orden es: primera posición (UTG), media (MP), cutoff (CO), botón (BTN), ciega pequeña (SB), ciega grande (BB).
After the flop the **button acts last**. Acting last means you see what others do first, so you can play more hands.|Après le flop, le **bouton parle en dernier**. Parler en dernier te laisse voir les autres d'abord, donc tu peux jouer plus de mains.|Después del flop, el **botón habla al final**. Así ves primero lo que hacen los demás y puedes jugar más manos.
Which seat can open the most hands?|Quelle position peut ouvrir le plus de mains ?|¿Qué posición puede abrir más manos?
First seat (UTG)|Première position (UTG)|Primera posición (UTG)
Cutoff (CO)|Cutoff (CO)|Cutoff (CO)
Button (BTN)|Bouton (BTN)|Botón (BTN)
The button acts last after the flop, so it opens the widest.|Le bouton parle en dernier après le flop, donc il ouvre le plus large.|El botón habla al final después del flop, así que abre más manos.
Memorize one chart|Mémoriser un seul tableau|Memoriza una sola tabla
The color is the earliest seat you raise from. Yellow is any seat. Orange, red, purple and blue need later seats. Dark means fold.|La couleur est la première position d'où tu relances. Jaune : partout. Orange, rouge, violet et bleu : plus tard. Sombre : se coucher.|El color es la primera posición desde la que subes. Amarillo: cualquiera. Naranja, rojo, morado y azul: más tarde. Oscuro: retirarse.
Learn one color at a time. Tap a color in the key to cover it, name its hands, then tap to check.|Apprends une couleur à la fois. Touche une couleur dans la légende pour la cacher, nomme ses mains, puis touche pour vérifier.|Aprende un color a la vez. Toca un color de la clave para taparlo, di sus manos y toca para comprobar.
A purple hand, and you sit in the first seat. What do you do?|Une main violette, et tu es en première position. Que fais-tu ?|Una mano morada y estás en la primera posición. ¿Qué haces?
Purple waits for the button or small blind. Any earlier, you fold it.|Le violet attend le bouton ou la petite blinde. Avant, tu te couches.|El morado espera al botón o a la ciega pequeña. Antes, te retiras.
Count your outs|Compter ses outs|Cuenta tus outs
Outs are unseen cards that improve your hand. With four hearts you need one more, and 13 − 4 = **9** hearts are left.|Les outs sont les cartes inconnues qui améliorent ta main. Avec quatre cœurs, il t'en faut un de plus, et il en reste 13 − 4 = **9**.|Los outs son cartas sin ver que mejoran tu mano. Con cuatro corazones necesitas uno más, y quedan 13 − 4 = **9**.
On the flop, multiply outs by 4. On the turn, multiply by 2. That's roughly your chance to hit.|Au flop, multiplie les outs par 4. Au turn, par 2. C'est à peu près ta chance de toucher.|En el flop, multiplica los outs por 4. En el turn, por 2. Es más o menos tu probabilidad de acertar.
9 outs on the turn. About what chance?|9 outs au turn. Quelle chance environ ?|9 outs en el turn. ¿Qué probabilidad, más o menos?
One card to come, so 9 × 2 = 18%.|Il reste une carte, donc 9 × 2 = 18 %.|Queda una carta, así que 9 × 2 = 18%.
Price a call|Le prix pour suivre|El precio de igualar
Divide what you must add by the pot after you add it. The pot is $6 with their bet in it and you add $2: 2 ÷ 8 = **25%**.|Divise ce que tu ajoutes par le pot une fois ta mise dedans. Le pot est de 6 $ avec leur mise et tu ajoutes 2 $ : 2 ÷ 8 = **25 %**.|Divide lo que pones entre el bote después de ponerlo. El bote es de $6 con su apuesta y pones $2: 2 ÷ 8 = **25%**.
If your chance to win is above the price, call. If it's below, fold. If nobody bet, checking is free.|Si ta chance de gagner dépasse le prix, suis. Sinon, couche-toi. Si personne n'a misé, parole est gratuit.|Si tu probabilidad de ganar supera el precio, iguala. Si no, retírate. Si nadie apostó, pasar es gratis.
The pot is $15 with their bet in it. You must add $5. What chance do you need?|Le pot est de 15 $ avec leur mise. Tu dois ajouter 5 $. Quelle chance te faut-il ?|El bote es de $15 con su apuesta. Debes poner $5. ¿Qué probabilidad necesitas?
5 ÷ (15 + 5) = 25%.|5 ÷ (15 + 5) = 25 %.|5 ÷ (15 + 5) = 25%.
Set your limit first|Fixer sa limite d'abord|Pon tu límite primero
Pick the most you can lose before you play, and stop when you reach it. The app starts at **{l}** and warns you at 75%.|Choisis le maximum que tu peux perdre avant de jouer, et arrête quand tu l'atteins. L'appli commence à **{l}** et t'avertit à 75 %.|Elige lo máximo que puedes perder antes de jugar y para cuando llegues. La app empieza en **{l}** y avisa al 75%.
Good play still loses often. Never add money to win back a loss.|Même en jouant bien, on perd souvent. N'ajoute jamais d'argent pour te refaire.|Aun jugando bien se pierde a menudo. Nunca pongas más dinero para recuperar.
You hit your limit, but you feel close to winning it back. What now?|Tu as atteint ta limite, mais tu sens que tu vas te refaire. Que fais-tu ?|Llegaste a tu límite, pero sientes que lo vas a recuperar. ¿Qué haces?
Stop for today|Arrêter pour aujourd'hui|Parar por hoy
Add a little more|Ajouter un peu|Poner un poco más
Play bigger hands|Jouer plus gros|Jugar más fuerte
The next cards don't know what you lost. Stopping is the plan working.|Les prochaines cartes ignorent ce que tu as perdu. S'arrêter, c'est le plan qui marche.|Las próximas cartas no saben cuánto perdiste. Parar es que el plan funciona.
Drill|Exercice|Ejercicio
Range quiz|Quiz des mains|Quiz de manos
Equity guess|Deviner l'équité|Adivinar la equidad
Mixed|Mélangé|Mixto
Results|Résultats|Resultados
Next ⏎|Suivant ⏎|Siguiente ⏎
Deal next|Main suivante|Otra mano
Hole cards|Cartes en main|Cartas propias
Spot & recommendation|Situation et conseil|Situación y consejo
Equity calculator|Calcul d'équité|Calculadora de equidad
See on the map|Voir sur la carte|Ver en el mapa
Run 5,000 sims|Lancer 5 000 simulations|Correr 5000 simulaciones
Save to history|Garder dans l'historique|Guardar en historial
`;
const DICT = new Map(TABLE.trim().split('\n').map((l) => { const [en, fr, es] = l.split('|'); return [en, { fr, es }] as const; }));
export const TABLE_ROWS = TABLE.trim().split('\n').map((l) => l.split('|'));
/** Labels asked for in another language but not translated. Used by the tests. */
export const missing = new Set<string>();

export function translate(lang: Lang, s: string, vars: Record<string, string | number> = {}): string {
  const hit = DICT.get(s);
  if (!hit && lang !== 'en') missing.add(s);
  return (lang === 'en' ? s : hit?.[lang] ?? s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
export function useT() {
  const lang = useStore().s.settings.lang;
  return (s: string, vars?: Record<string, string | number>) => translate(lang, s, vars);
}
/** Turns **bold** into <b>. */
export const rich = (s: string): ReactNode => s.split('**').map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));
