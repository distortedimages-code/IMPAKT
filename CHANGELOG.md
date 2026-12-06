# Versions d'IMPAKT

## 0.95.0

- **BREAK : six banques de dix emplacements.** Le panneau LOOPS a des onglets : **F1** et **F2**, les breaks d'usine,
  puis **A**, **B**, **C** et **D** pour vos boucles (quarante, 240 s de son à se partager). SLOT les parcourt tous
  (CHAPEL, A3…) ; SWAP reste dans la banque de la piste.
- **Vingt breaks d'usine**, rejoués dans l'esprit des breaks classiques par une batterie qu'IMPAKT fabrique lui-même :
  ce ne sont pas des enregistrements.
  - Le jeu : la caisse un peu derrière le temps, les notes fantômes, un swing par groove, aucun coup tout à fait pareil.
  - La batterie : grosse caisse, caisse claire et son timbre, charleston, ride, crash, toms, bongos, congas, tambourin.
  - La prise : une pièce (de la cabine sèche à la cage d'escalier), un compresseur, une bande, la bande passante d'un
    disque.
  - Chaque break est fait la première fois qu'une piste le joue, en une seconde ou deux.
- **Le tempo d'une boucle chargée** vient maintenant de ses coups quand son nom n'en donne pas : une boucle avec une
  queue, une levée ou une demi-mesure en trop trouve son tempo et ses mesures entières.
- Les 20 presets BREAK nomment chacun un break d'usine : une piste qui passe sur BREAK par un preset joue tout de suite.
- Les dix emplacements d'avant sont devenus la banque A : boucles, projets, p-locks et presets les retrouvent.

## 0.94.0

- **Huit progressions écrites** dans PROG (HALO et STRUM) : NAPL, VEIL, LIFT, ANDA, HAZE, DORN, NOIR et STAIR, de
  16 accords chacune (quatre tours d'une boucle dont les couleurs changent d'un tour à l'autre).
  - Elles sont écrites accord par accord, dans la tonalité de la note du trig, et sortent exprès d'une seule gamme :
    napolitain, ♭vii mineur, iv mineur en majeur, accords empruntés.
  - Chacune garde **une note tenue dans tous ses accords**, comme dans « one note blooms into 11 voices ». NAPL est
    cette progression-là : C, D♭maj7, B♭m9, B♭m(add9), puis D♭maj9, B♭m11, D♭maj7(♯11)…
  - **CHRD** en devient la densité (de 3 à 6 notes : la fondamentale, la tierce et la note tenue d'abord).
  - L'écran nomme l'accord joué (D♭ MAJ7(#11), B♭ MIN9…).
- **FAN** (HALO, page VOICE, à côté de GLID) : chaque nouvel accord part d'une seule note (une note qu'il partage avec
  le précédent, sinon sa fondamentale) et s'ouvre en glissant vers ses notes, de 30 ms à 4 s. **WIDE** passe sur la
  page AGE.
- **10 presets de plus** : huit HALO (ONE NOTE BLOOM, VEILED PEDAL, LIFTED FIFTH, ANDALUSIAN DUSK, HAZE ROUND, DORIAN
  FLOAT, NOIR LINE, STAIR BUILD) et deux STRUM (NEAPOLITAN HARP, ANDALUSIAN NYLON).
- Les projets et presets enregistrés gardent leur progression (la liste a grandi avant WALK).

## 0.93.1

- **POW!** : un appui fait au moment où le son démarre (le premier geste dans la page web) n'est plus perdu ; il
  joue sa montée sur le tempo du projet.
- La page web charge son moteur audio à l'adresse de sa version : un navigateur qui gardait celui de la version
  d'avant (juste après une mise à jour) prend le nouveau, au lieu d'ignorer les nouvelles touches comme POW!.
- La touche **X** déclenche POW! dans la page web ; dans le plugin, le clavier reste à l'hôte.

## 0.93.0

- **POW!** : une touche rouge à côté de WTF?! (ou **X** au clavier). La piste affichée joue une montée qui finit pile sur
  la prochaine mesure : appuyée en début de mesure, elle est longue ; vers la fin, c'est une rafale. Elle part du grave et
  monte en crescendo, toujours dans la gamme (celle du quantiseur, sinon une pentatonique mineure sur la piste), et la
  reverb de la piste gonfle pendant la montée, pour que la note aiguë résonne. Les trigs de la piste se taisent le temps
  de la montée.
  - Ses réglages (la flèche sur la touche) : l'ornement (**ARP**, **RUN**, **TURN**, **TRIL**, **OCT**), la vitesse des
    notes (1/64 à 1/8), l'étendue (1 à 4 octaves), où elle arrive (la prochaine mesure, 2 ou 4 mesures) et la dose de
    reverb ; la forme de la montée dessinée.
  - Sur toutes les machines qui ont une hauteur, batteries comprises ; la touche s'allume et se remplit jusqu'à l'arrivée.

## 0.92.0

- **EPROM balaie sa ROM** : une quatrième page, **SCAN**, fait bouger l'adresse pendant que la note sonne.
  - **PATH** : un seul chiffre (**C**, **B** ou **A**), toute une famille (**BC** : 64 ondes, C qui retient sur B) ou toute
    la ROM (**ABC** : les 512 ondes à la suite, comme un compteur). **SPAN** : jusqu'où, dans un sens ou dans l'autre.
  - **MODE** : **ENV** (part loin et revient), **RAMP**, **TRI**, **SAW**, **RND** (une onde au hasard à chaque période), ou
    **POS** (une place fixe, entre deux ondes si l'on veut, pour qu'un modulateur M1 à M4 la promène).
  - **TIME** de 5 ms à 10 s, ou sur le tempo (**LOCK TEMPO**, de 1/16 à 16 mesures) ; **TRIG** : repart à chaque coup
    (**HIT**) ou continue d'un coup à l'autre (**RUN**).
  - **MRPH** : les lignes d'adresse qui sautent d'une onde à l'autre (**JUMP**, comme sur la puce), jusqu'à un fondu
    complet entre les deux.
  - Les chiffres de l'écran suivent le balayage ; un rail sous eux montre où il en est.
- **FM TZ** : FMT gagne une troisième position, la FM linéaire qui passe par zéro (le compteur repart à l'envers dans la
  ROM). La hauteur reste celle de la note quelle que soit la profondeur : des cloches et des métaux justes. LIN, lui,
  cale toujours à zéro.
- **8 presets EPROM de plus** (26) : PERC SCAN, CUBE CRAWL, HARM PLUCK, VOWEL MORPH, WAVE DICE, TZ BELL, TZ METAL, TZ BASS.
- Un projet de la 0.91.0 dont FMT était sur LIN s'ouvre sur TZ : remettez-le sur LIN si besoin.

## 0.91.0

- **EPROM, une 48e machine** (famille **SYNTH**) : un VCO analogique modélisé qui fait défiler une ROM de 8 bits, sans
  processeur entre les deux, en hommage aux oscillateurs à tables d'ondes sans processeur du modulaire. Chaque cycle du
  VCO avance un compteur d'une adresse ; l'octet lu part droit dans un convertisseur. Le VCO tourne à 256 fois la note
  (16,7 kHz pour un do 2) : les marches restent collées à la note, et ce qu'elles ajoutent tombe sur ses harmoniques.
  - **La ROM** : 512 ondes de 256 octets (128 Ko, une EPROM de 1 Mbit), rangées en cube et adressées par trois chiffres,
    **A B C** (0 à 7), comme les afficheurs d'un module. A est la famille : **BASIC** (des formes, et ce qu'on leur fait),
    **PULSE** (64 largeurs : les parcourir fait une PWM), **HARM** (des recettes de partiels, de 1 à 64), **VOX** (des
    voyelles et la taille de la voix), **RAND** (du hasard, du brut au lissé), **LOGIC** (des opérations 8 bits sur
    l'adresse), **FM** (un rapport, un indice), **PERC** (un coup dans un cycle : joué très bas, un rythme). Les potards
    B et C affichent le nom de l'onde dans la famille. Toutes les ondes sont faites ici.
  - **SYNC** : le VCO de 1 à 8 fois la note, le compteur remis à zéro par la note (la synchro dure). **FM** : depuis un
    sinus à **FMR** fois la note, exponentielle ou linéaire (**FMT** : la linéaire cale à zéro, comme un cœur qui ne sait
    pas tourner à l'envers). Page **VCO** : FMR, FMT, **SWEP** et **STIM** (un balayage de la synchro à chaque coup),
    **PENV** et **PTIM** (une enveloppe de hauteur), **DRFT** (la dérive lente du cœur, son jitter, sa justesse qui
    baisse en haut de la tessiture).
  - Page **ROM** : **STEP** (256 à 8 marches par cycle), **BITS** (8 à 1 : les lignes basses tenues à zéro), **TAP** (une
    ligne de données seule, D7 à D0 : une onde carrée tirée des bits) et **TMIX**, **SUB** (un carré une octave en
    dessous, tiré du débordement du compteur), **DAC** (l'échelle du convertisseur déséquilibrée), **TONE** (son filtre RC).
  - **L'écran** : les trois chiffres allumés, l'escalier lu (le compteur qui court dessus), et sous lui les huit lignes de
    données, D7 en haut, comme un dump de la ROM (la ligne prise par TAP en rouge) ; l'horloge du VCO en haut à droite.
  - L'escalier est rendu exactement (l'aire de chaque marche sur chaque échantillon, au double de la fréquence) : il reste
    harmonique à plus de 99,9 % jusqu'au do 6 (1 kHz), sans repliement audible.
  - 18 presets.
- **VOX** passe dans la famille **CHORDS + VOICE**, à côté de CHOIR, pour laisser huit machines à la famille SYNTH.

## 0.90.2

- **Une piste HALO ne tourne plus sans fin après le stop.** Au stop, HALO laisse finir la montée (SWEL) de l'accord
  avant de le relâcher. Mais un modulateur aléatoire (S&H, RANDOM) sur TUNE ou CHRD, plus rapide qu'une longue montée,
  changeait l'accord à chaque tirage : chaque nouvel accord relançait la montée, et la nappe continuait de tourner pour
  toujours. Une fois le transport arrêté (ou la piste coupée), l'accord ne change plus : il finit sa montée et relâche.
  Un pad tenu à l'arrêt suit toujours les potards.

## 0.90.1

- **Une piste MANTRA ne bourdonne plus après le stop quand WTF?! est engagé.** Les tirages de WTF?! pouvaient monter
  ses HOLD (HLD1, HLD2) : au stop, la piste continuait de sonner sans fin tant que le potard restait tourné. Ce que
  WTF?! ajoute aux HOLD tient maintenant pendant la lecture, et un stop (ou un mute) le relâche.

## 0.90.0

- **Les modulateurs** : la page MOD passe de deux LFO et deux suiveurs à quatre modulateurs, **M1** à **M4** (▲ ■ ⬢ ●,
  chacun sa couleur), chacun d'un type au choix :
  - **WAVE** : le LFO, ses 16 formes, en mesure (SYNC) ou en Hz (FREE), avec sa phase (**PHAS**) ;
  - **RAND** : du hasard en marches ou glissé (**SMTH**), libre ou en boucle de 2 à 32 valeurs (**LEN**) qui change peu
    à peu avec **VARI** ; il peut repartir à chaque coup (**TRIG** HIT) ;
  - **ENV** : une enveloppe ATK, DEC, SUS, REL et sa courbe, déclenchée par les coups de la piste ou d'une autre ;
  - **FLLW** : le suiveur d'enveloppe.
- **Quatre routes par modulateur**, vers presque tous les réglages de la piste : la machine et ses pages de côté, le
  filtre, TONE, AMP, les envois, la rangée TRIG, et les autres modulateurs (M2 qui fait varier la vitesse de M1).
  **AMT** les dose toutes ensemble. Les routes se p-lockent.
- **Assigner** : maintenez **M1** (ou M2, M3, M4) et tournez un potard, la distance tournée devient la profondeur. Sur
  un téléphone ou à la souris, touchez **M1** : la touche reste allumée, tournez autant de potards que vous voulez, puis
  **OK**. Toucher un potard retourne sa route, deux touches la retirent.
- Un potard modulé montre un anneau de la couleur de chaque modulateur et un point qui suit la modulation. L'écran de
  MOD montre les quatre modulateurs en direct et les routes de celui qu'on choisit, avec leur profondeur à glisser.
- Les projets existants sonnent exactement comme avant : M1 et M2 sont les anciens LFO, M3 et M4 les anciens suiveurs.

## 0.89.0

- **WTF?!** : LIVE change de nom et gagne des modes. Touchez son nom sur la touche rouge : sa ligne de réglages
  s'ouvre en bas du séquenceur, à la place du looper et de la gamme (**×** les ramène).
  - **LIVE** : comme avant, un nouvel écart à chaque coup.
  - **LOOMND** : à gauche du centre, une boucle de hasard qui revient tous les **LEN** pas (de 1 à 64) ; à droite, du
    hasard à chaque coup. **NEW** tire une autre boucle.
  - **LFO** : une onde (sinus, triangle, rampes, carré, S&H, SLEW, EXP) promène tous les réglages de synthèse des
    pistes **r** ; en mesure (SYNC) ou en Hz (FREE) ; qui tourne seule (RUN), repart à chaque coup (HIT) ou fait un
    seul cycle par coup (ONE) ; **SPRD** décale les réglages entre eux.
- Les projets existants sonnent comme avant.

## 0.88.0

- **RTUN** (rangée TRIG, page MORE, à côté de RDEC) : la hauteur de chaque coup tirée au hasard (RND) ou en boucle, la
  même suite à chaque tour du pattern (LOOP). De quelques cents près du milieu à une octave en butée ; sur une piste
  qui suit la gamme, les notes tombent dans la gamme. RVEL reste sur la page TRIG.
- **Les potards à la même taille** : une seule échelle sur toutes les pages. Les effets (FX et master) ont tous la même
  grande taille, la machine et la rangée TRIG la taille normale, TONE et MOD une taille plus petite, les réglages fins
  de WEST la plus petite.
- **Nettoyage** : les commutateurs ne recouvrent plus leur nom (BAND, TYPE, MODE…), les inscriptions des potards ne
  débordent plus sur leurs voisins, les quatre modules de TONE ont la même largeur, l'écran de MOD est plus grand, WEST
  répartit ses réglages sur toute la largeur.
- **Mises à jour** : le panneau s'ouvre au milieu d'IMPAKT, en rouge, et le bandeau aussi. Sur Mac, une fois l'image
  disque téléchargée, un bouton copie la commande du Terminal.

## 0.87.2

- **Installation sur Mac** : glissez chaque élément sur le raccourci de son dossier, puis collez une commande dans le
  Terminal (Cmd + Espace, « Terminal »). Elle lève le blocage de macOS sur les fichiers téléchargés, enlève les
  anciennes copies d'IMPAKT de votre dossier personnel et fait valider l'Audio Unit, sans passer par les Réglages
  Système. Elle est dans le LISEZ-MOI, désormais visible dans la fenêtre de l'image disque, et sur la page Installer.
  L'installeur reste là pour qui le préfère.

## 0.87.1

- **Installeurs plus légers** : les sons de CHIMERA ne sont plus copiés dans chaque plugin. Un seul exemplaire sert au
  VST3, à l'AU et à l'application : `/Library/Application Support/IMPAKT` sur Mac, `C:\ProgramData\IMPAKT` sous
  Windows, `~/.local/share/IMPAKT` sous Linux.
  L'image disque Mac pèse beaucoup moins lourd.
- **Image disque Mac** : un quatrième raccourci, Application Support, pour y glisser le dossier des sons quand on
  installe à la main.

## 0.87.0

Première version publiée : IMPAKT s'installe sur Mac, Windows et Linux, et se met à jour tout seul.

- **47 machines**, dont RADIO (v87) : quatre récepteurs qui écoutent une station sur internet ou un récepteur ondes
  courtes partagé sur le réseau, joués en direct, mis en boucle ou fouillés dans leurs vingt dernières secondes.
- **Installeurs** : une image disque pour Mac (Apple Silicon et Intel) avec son installeur et des raccourcis vers les
  dossiers des plugins, un installeur pour Windows (VST3 et application), une archive pour Linux.
- **Mises à jour** : OPTION > Updates. Le plugin et l'application demandent une fois par session si une version plus
  récente existe, la téléchargent dans le dossier Téléchargements et l'ouvrent ; rien n'est remplacé tant que le
  logiciel de musique tourne.
- **Site** : le manuel complet, la procédure d'installation et la version navigateur, jouable sur téléphone.
- Le code d'IMPAKT est publié sous licence GNU GPL v3.
