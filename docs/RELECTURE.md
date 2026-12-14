# À relire — contenu pédagogique rédigé par Claude

Tout ce qui suit a été rédigé sans relecture humaine (`reviewed:false`). À vérifier, idéalement par une personne qui connaît la langue. Pour corriger : modifier `tools/pack-it/langs/<langue>/` (`content.json`, `chapters.json`, `placement.json` via `make_placement.py`, `glosses.json`) puis relancer `python -I tools/pack-it/build_pack.py --lang <langue> --words 330 --sentences 650`.

---

# Italien

## Parcours (chapitres)

1. **Les sons et les premiers mots** — Prononciation de base et mots indispensables pour se présenter. (32 mots ; étapes : lesson:prononciation, dialogue:presentations)
2. **Vocabulaire de base** — Les mots les plus fréquents de la langue, appris dans de vraies phrases. (44 mots ; étapes : grammar:articles)
3. **Grammaire de base** — Être et avoir, la négation, le genre et le nombre. (38 mots ; étapes : grammar:essere-avere, grammar:pronom-sujet, grammar:negation, grammar:genre-nombre)
4. **Premières phrases et structures** — Construire ses premières phrases : vouloir, demander, poser des questions. (38 mots ; étapes : grammar:presente, grammar:structures, dialogue:cafe)
5. **Vie quotidienne** — Maison, famille, temps, courses : le vocabulaire des jours ordinaires. (31 mots ; étapes : grammar:preps-contractees, dialogue:courses)
6. **Conversation** — Politesse, tutoiement et vouvoiement, échanges au téléphone et au restaurant. (32 mots ; étapes : grammar:politesse, dialogue:telephone, dialogue:restaurant)
7. **Se déplacer et voyager** — Demander son chemin, prendre le train, réserver une chambre. (31 mots ; étapes : dialogue:orientation, dialogue:gare, dialogue:hotel)
8. **Raconter au passé** — Parler de ce qui s’est passé : le passé composé. (32 mots ; étapes : grammar:passato-prossimo)
9. **Lecture et compréhension** — Phrases plus longues et mots moins fréquents pour lire et suivre un film. (38 mots ; étapes : —)

## Leçons

### Prononciation : les bases

- L’italien s’écrit presque comme il se prononce : chaque lettre se lit, y compris les voyelles finales. Il n’y a pas de voyelles muettes.
- Les voyelles sont pures, courtes et nettes (pas de diphtongue). « a, e, i, o, u » se prononcent comme en français ; « u » = « ou » (ex. « luna » = « louna »).
- Le « e » final se prononce toujours. Dans « fame », on entend bien « fa-mé ».
- « c » devant e/i se prononce « tch » ; ailleurs « k ». — _ciao, cena, casa, che_
- « g » devant e/i se prononce « dj » ; ailleurs comme dans « gare ». — _gelato, gente, gatto, ghiaccio_
- « ch » et « gh » servent à garder le son dur devant e/i. — _che, chi, spaghetti, ghiaccio_
- « sc » devant e/i se prononce comme « ch » français ; « sch » devant e/i = « sk ». — _scena, pesce, scherzo_
- « gn » = « gn » de « montagne » ; « gli » = « ill » de « bouillon » (le son [ʎ]). — _bagno, famiglia, figlio_
- « z » se prononce « ts » ou « dz » ; « h » ne se prononce jamais. — _grazie, pizza, ho, hanno_
- Les consonnes doubles se prononcent vraiment doubles : on tient le son un instant. Elles changent le sens. — _pena / penna, caro / carro, sete / sette_
- L’accent tonique tombe le plus souvent sur l’avant-dernière syllabe. Quand il tombe sur la dernière, il est écrit. — _parlare, città, perché, papà_

## Grammaire

### Les articles : il, lo, la, l’, i, gli, le

Masculin singulier : « il » (il libro), « lo » devant s+consonne, z, gn, ps (lo studente, lo zio), « l’ » devant une voyelle (l’amico). Pluriel masculin : « i » ou « gli ». Féminin : « la » / « l’ » au singulier, « le » au pluriel. Indéfinis : un, uno, una, un’.

### Prépositions contractées : del, al, nel, sul…

Quand « di, a, da, in, su » précèdent l’article défini, elles fusionnent : di + il = del, a + il = al, da + il = dal, in + il = nel, su + il = sul. Au féminin : della, alla, dalla, nella, sulla. Ce n’est pas « de le » ni « à le » ! En français aussi on dit « du » et « au », mais l’italien le fait pour cinq prépositions.

### Essere et avere

Essere (être) : sono, sei, è, siamo, siete, sono. Avere (avoir) : ho, hai, ha, abbiamo, avete, hanno. Le « h » de « ho, hai, ha, hanno » est muet : il sert seulement à distinguer « ho » de « o » (ou) et « hanno » de « anno » (an).

### Pas besoin du pronom sujet

La terminaison du verbe indique la personne : « parlo » = je parle, « parli » = tu parles. On ajoute « io, tu… » seulement pour insister ou clarifier. « Sono stanco » suffit pour « je suis fatigué ».

### La négation : non

On met « non » devant le verbe : « Non so » = je ne sais pas. Avec « niente, nessuno, mai », on garde « non » devant le verbe : « Non vedo nessuno » = je ne vois personne. Une seule négation en français (ne… pas) mais en italien « non » + « nessuno » se combinent.

### Le passé composé (passato prossimo)

Comme en français : auxiliaire + participe passé. Mais le choix de l’auxiliaire diffère parfois : « sono andato » (aller prend essere), « ho mangiato » (avere). Avec essere, le participe s’accorde avec le sujet : « lei è andata ».

### Genre et nombre : -o / -a / -e / -i

Un nom en -o est le plus souvent masculin (pluriel -i : amico → amici), un nom en -a féminin (pluriel -e : amica → amiche), un nom en -e peut être des deux (pluriel -i : il padre → i padri). Les adjectifs s’accordent : « un ragazzo felice, una ragazza felice ».

### Tutoiement et vouvoiement : tu / Lei

Pour vouvoyer une personne, l’italien emprunte la 3e personne du singulier : « Come sta? » (Comment allez-vous ?), « Scusi » (Excusez-moi) à côté de « Come stai? », « Scusa » (tutoiement). « Voi » ne s’emploie que pour plusieurs personnes.

### Le présent : trois familles de verbes

Les verbes en -are (parlare), -ere (vedere) et -ire (dormire) se conjuguent par familles. Présent de « parlare » : parlo, parli, parla, parliamo, parlate, parlano. Les verbes très courants sont irréguliers : andare (vado, vai, va), fare (faccio, fai, fa), potere (posso), volere (voglio), dovere (devo). On les apprend en situation, phrase par phrase.

### Premières structures utiles

Vouloir : « Voglio un caffè » / « Voglio andare ». Il y a : « C’è » (singulier), « Ci sono » (pluriel). Demander poliment : « Posso…? », « Può…? », « Vorrei… » (je voudrais). Questions : le mot interrogatif vient en tête (« Dov’è…? », « Quanto costa? »). À l’oral, l’intonation seule transforme une phrase en question : « Hai fame? ».

## Faux amis

- **camera** — « camera » veut dire chambre (pièce), pas caméra. La caméra se dit « telecamera ».
- **libreria** — « libreria » est une librairie (où l’on achète des livres), pas une bibliothèque. Une bibliothèque : « biblioteca ».
- **pretendere** — « pretendere » signifie exiger, pas prétendre. « Prétendre » se dit « sostenere ».
- **attualmente** — « attualmente » veut dire en ce moment, pas actuellement au sens de « réellement ».
- **parenti** — « parenti » désigne les proches de la famille (cousins, oncles…) et pas seulement les parents (père et mère = « genitori »).
- **sale** — « sale » veut dire sel (« il sale »), pas « sale » (pas propre). Pas propre : « sporco ».
- **burro** — « burro » est le beurre. Un âne se dit « asino ».
- **fattoria** — « fattoria » est une ferme, pas une usine. Une usine : « fabbrica ».
- **stanza** — « stanza » désigne une pièce ou une chambre ; pas une stance (strophe).
- **magazzino** — « magazzino » est un entrepôt, pas un magasin. Un magasin : « negozio ».
- **cognome** — « cognome » est le nom de famille (« nome » est le prénom).

## Dialogues d'écoute

### Au café

- Buongiorno! Cosa prende? — Bonjour ! Qu’est-ce que vous prenez ?
- Un caffè, per favore. — Un café, s’il vous plaît.
- Subito. Altro? — Tout de suite. Autre chose ?
- No, grazie. Quant’è? — Non, merci. C’est combien ?

### Se présenter

- Ciao, mi chiamo Marco. E tu? — Salut, je m’appelle Marco. Et toi ?
- Io sono Anna. Piacere! — Moi, c’est Anna. Enchantée !
- Sei italiana? — Tu es italienne ?
- No, sono francese. — Non, je suis française.

### Demander son chemin

- Scusi, dov’è la stazione? — Excusez-moi, où est la gare ?
- Sempre dritto, poi a destra. — Tout droit, puis à droite.
- È lontano? — C’est loin ?
- No, cinque minuti a piedi. — Non, cinq minutes à pied.

### Au restaurant

- Vorrei un tavolo per due. — Je voudrais une table pour deux.
- Certo. Da questa parte, prego. — Bien sûr. Par ici, je vous en prie.
- Il conto, per favore. — L’addition, s’il vous plaît.
- Arriva subito. — Je vous l’apporte tout de suite.

### À l’hôtel

- Buonasera, ho una prenotazione. — Bonsoir, j’ai une réservation.
- Come si chiama? — Comment vous appelez-vous ?
- Mi chiamo Rossi. Una camera per due notti. — Je m’appelle Rossi. Une chambre pour deux nuits.
- Va bene. Ecco la chiave. — Très bien. Voici la clé.

### À la gare

- Un biglietto per Roma, per favore. — Un billet pour Rome, s’il vous plaît.
- Andata e ritorno? — Aller-retour ?
- Solo andata. A che ora parte il treno? — Aller simple. À quelle heure part le train ?
- Alle dieci e trenta. — À dix heures trente.

### Faire les courses

- Mi dà un chilo di pomodori? — Vous me donnez un kilo de tomates ?
- Certo. Altro? — Bien sûr. Autre chose ?
- Sì, due bottiglie d’acqua. — Oui, deux bouteilles d’eau.
- Sono otto euro. — Ça fait huit euros.

### Au téléphone

- Pronto? Chi parla? — Allô ? Qui est à l’appareil ?
- Sono Luca. C’è Maria? — C’est Luca. Maria est là ?
- No, non c’è. Vuoi lasciare un messaggio? — Non, elle n’est pas là. Tu veux laisser un message ?
- No, richiamo più tardi. Grazie! — Non, je rappelle plus tard. Merci !

## Quiz de niveau (la bonne réponse est marquée ✔)

- [A1 vocab] casa → chat · voiture · ✔ maison · rue
- [A1 vocab] mangiare → dormir · courir · boire · ✔ manger
- [A1 vocab] acqua → lait · ✔ eau · vin · pain
- [A1 grammar] Io ___ francese. → siamo · è · ✔ sono · sei
- [A1 grammar] ___ casa è grande. → Lo · ✔ La · Il · I
- [A1 grammar] Marco ___ due fratelli. → hai · hanno · ✔ ha · ho
- [A1 reading] Dove è la stazione? → Quelle heure est-il ? · Comment vas-tu ? · Combien ça coûte ? · ✔ Où est la gare ?
- [A1 reading] Vorrei un caffè, per favore. → Il boit un café. · ✔ Je voudrais un café, s'il vous plaît. · Où est le café ? · J'aime le café.
- [A1 listening] Buongiorno, come stai? → Bonsoir, bonne nuit. · Merci beaucoup. · ✔ Bonjour, comment vas-tu ? · Excusez-moi, où est la gare ?
- [A1 listening] Mi chiamo Luca. → J'habite à Luca. · Luca est mon frère. · Je cherche Luca. · ✔ Je m'appelle Luca.
- [A2 vocab] biglietto → carte · ✔ billet · valise · clé
- [A2 vocab] settimana → heure · mois · année · ✔ semaine
- [A2 vocab] cognome → âge · adresse · ✔ nom de famille · prénom
- [A2 grammar] Ieri ___ al cinema. → vado · andando · ✔ sono andato · andrò
- [A2 grammar] Vado ___ stazione. → della · sulla · nella · ✔ alla
- [A2 grammar] Maria è ___ di Paolo. → ✔ più alta · più alto · alta più · molto alto
- [A2 reading] Ho perso il treno e ho dovuto aspettare un'ora. → ✔ J'ai raté le train et j'ai dû attendre une heure. · Je vais prendre le train dans une heure. · J'ai pris le train et j'ai attendu une heure. · Le train est parti à l'heure.
- [A2 reading] Domani non lavoro perché è festa. → Il y a une fête chez moi demain. · ✔ Demain je ne travaille pas car c'est férié. · Demain je travaille toute la journée. · Hier je n'ai pas travaillé.
- [A2 listening] Vorrei prenotare un tavolo per stasera. → La table est réservée pour demain. · ✔ Je voudrais réserver une table pour ce soir. · Nous avons mangé hier soir. · Je voudrais acheter une table.
- [A2 listening] Quanto costa questo vestito? → J'aime ce vêtement. · Où as-tu acheté cette robe ? · Cette robe est trop chère. · ✔ Combien coûte cette robe ?
- [B1 vocab] nonostante → ✔ malgré · avant · pendant · donc
- [B1 vocab] raggiungere → oublier · ✔ atteindre · prêter · refuser
- [B1 vocab] quotidiano → solide · rare · ancien · ✔ quotidien
- [B1 grammar] Se avessi più tempo, ___ di più. → leggerò · ✔ leggerei · ho letto · leggo
- [B1 grammar] Penso che lui ___ ragione. → avrà · ✔ abbia · ha · aveva
- [B1 grammar] Questo è il libro di ___ ti ho parlato. → chi · che · quale · ✔ cui
- [B1 reading] Se non fosse stato per il tuo aiuto, non ce l'avrei fatta. → ✔ Sans ton aide, je n'y serais pas arrivé. · Grâce à ton aide, j'y suis arrivé. · Tu n'as pas voulu m'aider. · Je n'ai pas eu besoin de ton aide.
- [B1 reading] Mi sono trasferito qui da due anni, ma non mi sono ancora abituato al clima. → ✔ Je me suis installé ici il y a deux ans mais je ne me suis pas encore habitué au climat. · Je vais déménager dans deux ans à cause du climat. · J'aime beaucoup le climat d'ici depuis deux ans. · Je viens d'arriver et le climat me plaît.
- [B1 listening] Dovresti parlarne con il tuo capo prima di decidere. → Ton chef a décidé sans toi. · Tu as parlé à ton chef après avoir décidé. · Je vais parler à ton chef. · ✔ Tu devrais en parler à ton chef avant de décider.
- [B1 listening] Non sono ancora riuscito a trovare un appartamento. → J'ai déjà trouvé un appartement. · ✔ Je n'ai pas encore réussi à trouver un appartement. · Je n'ai pas besoin d'appartement. · Mon appartement est trop cher.
- [B2 vocab] sebbene → à moins que · parce que · afin que · ✔ bien que
- [B2 vocab] imprescindibile → ✔ indispensable · imprécis · impossible · imprévisible
- [B2 vocab] affidabile → flexible · agréable · ✔ fiable · rapide
- [B2 grammar] Sebbene ___ stanco, ha continuato a lavorare. → era · è stato · ✔ fosse · sarà
- [B2 grammar] Se l'avessi saputo, te l'___ detto. → ho · avevo · ✔ avrei · avessi
- [B2 grammar] È un problema ___ soluzione non è semplice. → di cui · cui · ✔ la cui · che
- [B2 reading] Nonostante le difficoltà, il progetto è stato portato a termine nei tempi previsti. → ✔ Malgré les difficultés, le projet a été mené à terme dans les délais. · Le projet n'a pas rencontré de difficultés. · À cause des difficultés, le projet a été abandonné. · Le projet est en retard sur le calendrier.
- [B2 reading] L'azienda ha deciso di ridurre i costi senza rinunciare alla qualità. → L'entreprise a renoncé à la qualité pour réduire les coûts. · L'entreprise a augmenté ses prix pour améliorer la qualité. · L'entreprise ne contrôle plus ses coûts. · ✔ L'entreprise a décidé de réduire les coûts sans renoncer à la qualité.
- [B2 listening] Avrei preferito che tu mi avessi avvertito in anticipo. → ✔ J'aurais préféré que tu me préviennes à l'avance. · Je préfère que tu me préviennes demain. · Tu m'as prévenu trop tard et je suis content. · Je t'ai prévenu hier.
- [B2 listening] Per quanto mi riguarda, la questione è chiusa. → ✔ En ce qui me concerne, la question est close. · Je ne suis pas concerné par la question. · La question reste ouverte. · Cette question me concerne beaucoup.

## Gloses des 316 mots

Dans `tools/pack-it/langs/it/glosses.json` (un sens principal par mot ; à compléter si plusieurs sens courants).

---

# Anglais

## Parcours (chapitres)

1. **Les sons et les premiers mots** — Prononciation des pièges anglais et mots indispensables pour se présenter. (32 mots ; étapes : lesson:prononciation, dialogue:introductions)
2. **Vocabulaire de base** — Les mots les plus fréquents de la langue, appris dans de vraies phrases. (46 mots ; étapes : grammar:articles, grammar:pluriel-possessifs)
3. **Grammaire de base** — To be, to have, le sujet obligatoire et l’ordre des mots. (38 mots ; étapes : grammar:be-have, grammar:pronoms-sujet, grammar:ordre-mots)
4. **Premières phrases et structures** — Construire ses premières phrases : vouloir, demander, le présent et do. (39 mots ; étapes : grammar:present-simple, grammar:structures, dialogue:cafe)
5. **Vie quotidienne** — Maison, famille, temps, courses : le vocabulaire des jours ordinaires. (32 mots ; étapes : grammar:present-continu, dialogue:shop)
6. **Conversation** — Politesse et échanges au téléphone et au restaurant. (33 mots ; étapes : grammar:politesse, dialogue:phone, dialogue:restaurant)
7. **Se déplacer et voyager** — Demander son chemin, prendre le train, réserver une chambre. (32 mots ; étapes : dialogue:directions, dialogue:station, dialogue:hotel)
8. **Raconter au passé** — Parler de ce qui s’est passé : le prétérit, réguliers et irréguliers. (32 mots ; étapes : grammar:passe)
9. **Lecture et compréhension** — Phrases plus longues et mots moins fréquents pour lire et suivre un film. (39 mots ; étapes : —)

## Leçons

### Prononciation : les pièges pour un francophone

- L’anglais ne s’écrit pas comme il se prononce : on apprend le son de chaque mot, pas seulement ses lettres. Écoute toujours avant de répéter.
- Le « th » n’existe pas en français. Pour « think », place la langue entre les dents et souffle (comme un « s » mou). Pour « this », même position mais en faisant vibrer la voix (comme un « z » mou). — _think, thank, this, that, the_
- Le « h » est aspiré : on expire franchement, comme un petit souffle. Il ne faut pas l’avaler comme en français. — _he, have, home, hello, hand_
- Le « r » anglais ne se prononce pas au fond de la gorge : la langue se recourbe sans toucher le palais. — _right, red, really, around_
- Le son « i » est double : court dans « ship » (comme « i »), long dans « sheep » (comme « i » tenu). Le sens change. — _ship / sheep, live / leave, it / eat_
- Le « -ed » du passé se prononce de trois façons : « t » (looked), « d » (played) ou « id » (wanted, needed). — _looked, played, wanted_
- Beaucoup de voyelles non accentuées deviennent un son neutre, très court, le « schwa » : l’anglais n’articule pas tout. C’est le rythme de la phrase qui compte, avec des syllabes fortes et d’autres très faibles. — _about, family, banana_
- Lettres muettes fréquentes : « k » dans « know », « w » dans « write », « gh » dans « night », « l » dans « walk ». — _know, write, night, walk, talk_
- Dans la phrase, le mot important est accentué, les petits mots (to, of, a, the) sont à peine prononcés. Tente d’imiter la mélodie en répétant à voix haute (shadowing).

## Grammaire

### To be et to have

To be : I am, you are, he/she/it is, we are, you are, they are. To have : I have, you have, he/she/it has, we have, they have. Contractions très courantes à l’oral : I’m, you’re, he’s, we’re… et I’ve, you’ve… Attention : en anglais, l’âge et la faim s’expriment avec « be » (I am twenty, I am hungry), pas « have ».

### Le pronom sujet est obligatoire

Contrairement à l’italien, l’anglais exige toujours un sujet : « It’s cold » (Il fait froid), « There is a problem » (Il y a un problème). Le verbe ne change presque pas : seule la 3e personne du singulier ajoute -s au présent (he works).

### Les articles : a, an, the

« a » devant un son consonne (a car), « an » devant un son voyelle (an apple, an hour). « the » vaut le, la, les. Pas d’article devant les noms au sens général : « I like music », « Life is hard ».

### Le présent simple et do

Négation et question se font avec l’auxiliaire « do » : « I don’t know », « Do you want it? », « She doesn’t like it » (après doesn’t, le verbe perd son -s). Réponse courte : « Yes, I do. / No, I don’t. »

### Présent simple ou présent continu

Habitudes et vérités : présent simple (I work in a school). Action en cours : be + verbe en -ing (I’m working now). Le français emploie le même présent pour les deux, d’où des confusions fréquentes.

### L’ordre des mots

Sujet – verbe – complément : « I see you ». L’adjectif se place avant le nom et ne s’accorde jamais : « a big house », « big houses ».

### Pluriel, possessifs et pronoms compléments

Pluriel régulier en -s (a friend, two friends) avec des irréguliers courants : man/men, woman/women, child/children. Possessifs : my, your, his, her, our, their selon le possesseur, pas selon l’objet : « his mother », « her father ». Compléments : me, you, him, her, it, us, them.

### Le passé simple (prétérit)

Verbes réguliers : verbe + -ed (I wanted). Beaucoup de verbes courants sont irréguliers et s’apprennent par cœur : go → went, see → saw, have → had, make → made, take → took, come → came. Négation et question avec « did » : « I didn’t go », « Did you see it? ».

### Premières structures utiles

Vouloir : I want + nom / I want to + verbe. Il y a : there is (singulier), there are (pluriel). Demander poliment : Can I…? / Could you…? / Would you like…? Avec « please » on adoucit. Question avec « what / where / when / who / why / how » placé en tête : Where do you live?

### Politesse : pas de tu / vous

« You » sert pour tu et vous : pas de vouvoiement grammatical. La politesse passe par le ton et des formules : please, thank you, excuse me, sorry, could you…, would you mind…. Sir et ma’am (madam) sont des formules de respect appuyées.

## Faux amis

- **actually** — « actually » veut dire « en fait », pas « actuellement ». « Actuellement » = currently / at the moment.
- **library** — « library » est une bibliothèque, pas une librairie (= bookshop / bookstore).
- **sensible** — « sensible » veut dire raisonnable, pas sensible. « Sensible » (émotif) = sensitive.
- **eventually** — « eventually » veut dire « finalement, à la fin », pas « éventuellement » (= possibly / if necessary).
- **location** — « location » signifie emplacement, lieu ; pas la location d’un logement (= rental).
- **attend** — « attend » veut dire assister à, pas attendre. Attendre = wait (for).
- **pretend** — « pretend » veut dire faire semblant, pas prétendre. Prétendre = claim.
- **college** — « college » est une université ou un établissement d’enseignement supérieur, pas un collège (= middle school).
- **lecture** — « lecture » est un cours magistral ou une conférence ; une lecture = reading.
- **journey** — « journey » est un voyage ou un trajet, pas une journée (= day).
- **chance** — « chance » signifie occasion ou possibilité, pas bonne fortune. « Bonne chance » = good luck.
- **sympathetic** — « sympathetic » veut dire compatissant, pas sympathique. Sympathique = nice.

## Dialogues d'écoute

### At the café

- Good morning! What can I get you? — Bonjour ! Qu’est-ce que je vous sers ?
- A coffee, please. — Un café, s’il vous plaît.
- Anything else? — Autre chose ?
- No, thank you. How much is it? — Non, merci. C’est combien ?

### Introductions

- Hi, I'm Mark. What's your name? — Salut, je suis Mark. Comment tu t’appelles ?
- I'm Anna. Nice to meet you. — Je suis Anna. Enchantée.
- Are you from London? — Tu viens de Londres ?
- No, I'm French. — Non, je suis française.

### Asking the way

- Excuse me, where is the station? — Excusez-moi, où est la gare ?
- Go straight on, then turn left. — Allez tout droit, puis tournez à gauche.
- Is it far? — C’est loin ?
- No, it's five minutes on foot. — Non, c’est à cinq minutes à pied.

### At the restaurant

- A table for two, please. — Une table pour deux, s’il vous plaît.
- Of course. This way, please. — Bien sûr. Par ici, je vous prie.
- Can we have the bill, please? — Pouvons-nous avoir l’addition, s’il vous plaît ?
- Right away. — Tout de suite.

### At the hotel

- Good evening. I have a reservation. — Bonsoir. J’ai une réservation.
- What's your name, please? — Quel est votre nom, s’il vous plaît ?
- Rossi. A room for two nights. — Rossi. Une chambre pour deux nuits.
- Here is your key. — Voici votre clé.

### At the station

- A ticket to London, please. — Un billet pour Londres, s’il vous plaît.
- Single or return? — Aller simple ou aller-retour ?
- Single. What time is the train? — Aller simple. À quelle heure est le train ?
- At half past ten. — À dix heures et demie.

### In a shop

- Can I help you? — Puis-je vous aider ?
- Yes, I'm looking for a gift. — Oui, je cherche un cadeau.
- How about this one? — Et celui-ci ?
- I like it. I'll take it. — Il me plaît. Je le prends.

### On the phone

- Hello? Who's speaking? — Allô ? Qui est à l’appareil ?
- It's Luke. Is Maria there? — C’est Luke. Maria est là ?
- No, she's out. Can I take a message? — Non, elle est sortie. Puis-je prendre un message ?
- No, I'll call back later. Thanks! — Non, je rappellerai plus tard. Merci !

## Quiz de niveau (la bonne réponse est marquée ✔)

- [A1 vocab] house → chat · voiture · ✔ maison · rue
- [A1 vocab] water → lait · pain · vin · ✔ eau
- [A1 vocab] friend → frère · ✔ ami · patron · voisin
- [A1 grammar] I ___ French. → be · are · ✔ am · is
- [A1 grammar] She ___ two brothers. → is · ✔ has · have · haves
- [A1 grammar] I ___ like coffee. → not · no · ✔ don't · doesn't
- [A1 reading] Where is the station? → Quelle heure est-il ? · Comment vas-tu ? · Combien ça coûte ? · ✔ Où est la gare ?
- [A1 reading] I would like a coffee, please. → Il boit un café. · ✔ Je voudrais un café, s'il vous plaît. · Où est le café ? · J'aime le café.
- [A1 listening] How are you today? → Où vas-tu aujourd'hui ? · Qui es-tu ? · ✔ Comment vas-tu aujourd'hui ? · Quel jour sommes-nous ?
- [A1 listening] My name is Luke. → J'habite chez Luke. · Luke est mon frère. · Je cherche Luke. · ✔ Je m'appelle Luke.
- [A2 vocab] ticket → carte · ✔ billet · valise · clé
- [A2 vocab] week → heure · mois · année · ✔ semaine
- [A2 vocab] surname → âge · adresse · ✔ nom de famille · prénom
- [A2 grammar] Yesterday I ___ to the cinema. → go · goes · ✔ went · going
- [A2 grammar] He ___ TV when I called. → watches · has watch · watch · ✔ was watching
- [A2 grammar] This book is ___ than that one. → ✔ more interesting · most interesting · interestinger · more interested
- [A2 reading] I missed the train and had to wait for an hour. → ✔ J'ai raté le train et j'ai dû attendre une heure. · Je vais prendre le train dans une heure. · J'ai pris le train et j'ai attendu une heure. · Le train est parti à l'heure.
- [A2 reading] I don't work tomorrow because it's a holiday. → Il y a une fête chez moi demain. · ✔ Je ne travaille pas demain car c'est férié. · Demain je travaille toute la journée. · Hier je n'ai pas travaillé.
- [A2 listening] I'd like to book a table for tonight. → La table est réservée pour demain. · ✔ Je voudrais réserver une table pour ce soir. · Nous avons mangé hier soir. · Je voudrais acheter une table.
- [A2 listening] How much does this dress cost? → J'aime ce vêtement. · Où as-tu acheté cette robe ? · Cette robe est trop chère. · ✔ Combien coûte cette robe ?
- [B1 vocab] although → ✔ bien que · avant · pendant · donc
- [B1 vocab] achieve → oublier · ✔ atteindre / réaliser · prêter · refuser
- [B1 vocab] daily → solide · rare · ancien · ✔ quotidien
- [B1 grammar] If I had more time, I ___ more. → read · ✔ would read · am reading · will read
- [B1 grammar] I have lived here ___ two years. → during · ✔ for · since · from
- [B1 grammar] This is the book ___ I told you about. → where · what · who · ✔ that
- [B1 reading] If it hadn't been for your help, I wouldn't have made it. → ✔ Sans ton aide, je n'y serais pas arrivé. · Grâce à ton aide, j'y suis arrivé. · Tu n'as pas voulu m'aider. · Je n'ai pas eu besoin de ton aide.
- [B1 reading] I moved here two years ago, but I still haven't got used to the weather. → ✔ J'ai déménagé ici il y a deux ans mais je ne me suis toujours pas habitué au temps. · Je vais déménager dans deux ans à cause du temps. · J'adore le temps d'ici depuis deux ans. · Je viens d'arriver et le temps me plaît.
- [B1 listening] You should talk to your boss before you decide. → Ton chef a décidé sans toi. · Tu as parlé à ton chef après avoir décidé. · Je vais parler à ton chef. · ✔ Tu devrais parler à ton chef avant de décider.
- [B1 listening] I haven't managed to find a flat yet. → J'ai déjà trouvé un appartement. · ✔ Je n'ai pas encore réussi à trouver un appartement. · Je n'ai pas besoin d'appartement. · Mon appartement est trop cher.
- [B2 vocab] nevertheless → autrefois · jamais · ailleurs · ✔ néanmoins
- [B2 vocab] reliable → ✔ fiable · rapide · agréable · flexible
- [B2 vocab] reluctant → impatient · fatigué · ✔ réticent · reconnaissant
- [B2 grammar] Had I known, I ___ told you. → will have · would · ✔ would have · had
- [B2 grammar] He suggested that she ___ a doctor. → sees · saw · ✔ see · seeing
- [B2 grammar] It's a problem ___ solution isn't simple. → who's · of what · ✔ whose · which
- [B2 reading] Despite the difficulties, the project was completed on schedule. → ✔ Malgré les difficultés, le projet a été terminé dans les délais. · Le projet n'a pas rencontré de difficultés. · À cause des difficultés, le projet a été abandonné. · Le projet est en retard sur le calendrier.
- [B2 reading] The company decided to cut costs without giving up quality. → L'entreprise a renoncé à la qualité pour réduire les coûts. · L'entreprise a augmenté ses prix pour améliorer la qualité. · L'entreprise ne contrôle plus ses coûts. · ✔ L'entreprise a décidé de réduire les coûts sans renoncer à la qualité.
- [B2 listening] I would have preferred it if you had warned me in advance. → ✔ J'aurais préféré que tu me préviennes à l'avance. · Je préfère que tu me préviennes demain. · Tu m'as prévenu trop tard et je suis content. · Je t'ai prévenu hier.
- [B2 listening] As far as I'm concerned, the matter is closed. → ✔ En ce qui me concerne, la question est close. · Je ne suis pas concerné par la question. · La question reste ouverte. · Cette question me concerne beaucoup.

## Gloses des 323 mots

Dans `tools/pack-it/langs/en/glosses.json` (un sens principal par mot ; à compléter si plusieurs sens courants).

## Phrases

Les phrases viennent de Tatoeba (traductions par des bénévoles, qualité variable). Signaler toute phrase bizarre : elle pourra être exclue via `overrides.json`.
