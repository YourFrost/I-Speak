"""Génère langs/<code>/placement.json (banque du quiz de niveau). La bonne réponse est donnée en premier puis mélangée (graine fixe)."""
import json
import random
import sys
from pathlib import Path

PROMPTS = {"vocab": "Que signifie ce mot ?", "grammar": "Complète la phrase.",
           "reading": "Que signifie cette phrase ?", "listening": "Écoute, puis choisis ce que tu as compris."}

IT = [
 ("vocab","A1","casa","maison","voiture","rue","chat"),
 ("vocab","A1","mangiare","manger","dormir","courir","boire"),
 ("vocab","A1","acqua","eau","lait","pain","vin"),
 ("grammar","A1","Io ___ francese.","sono","sei","è","siamo"),
 ("grammar","A1","___ casa è grande.","La","Il","Lo","I"),
 ("grammar","A1","Marco ___ due fratelli.","ha","ho","hai","hanno"),
 ("reading","A1","Dove è la stazione?","Où est la gare ?","Quelle heure est-il ?","Combien ça coûte ?","Comment vas-tu ?"),
 ("reading","A1","Vorrei un caffè, per favore.","Je voudrais un café, s'il vous plaît.","J'aime le café.","Où est le café ?","Il boit un café."),
 ("listening","A1","Buongiorno, come stai?","Bonjour, comment vas-tu ?","Bonsoir, bonne nuit.","Merci beaucoup.","Excusez-moi, où est la gare ?"),
 ("listening","A1","Mi chiamo Luca.","Je m'appelle Luca.","J'habite à Luca.","Je cherche Luca.","Luca est mon frère."),
 ("vocab","A2","biglietto","billet","valise","clé","carte"),
 ("vocab","A2","settimana","semaine","mois","année","heure"),
 ("vocab","A2","cognome","nom de famille","prénom","adresse","âge"),
 ("grammar","A2","Ieri ___ al cinema.","sono andato","vado","andrò","andando"),
 ("grammar","A2","Vado ___ stazione.","alla","della","nella","sulla"),
 ("grammar","A2","Maria è ___ di Paolo.","più alta","più alto","alta più","molto alto"),
 ("reading","A2","Ho perso il treno e ho dovuto aspettare un'ora.","J'ai raté le train et j'ai dû attendre une heure.","J'ai pris le train et j'ai attendu une heure.","Le train est parti à l'heure.","Je vais prendre le train dans une heure."),
 ("reading","A2","Domani non lavoro perché è festa.","Demain je ne travaille pas car c'est férié.","Demain je travaille toute la journée.","Hier je n'ai pas travaillé.","Il y a une fête chez moi demain."),
 ("listening","A2","Vorrei prenotare un tavolo per stasera.","Je voudrais réserver une table pour ce soir.","Je voudrais acheter une table.","Nous avons mangé hier soir.","La table est réservée pour demain."),
 ("listening","A2","Quanto costa questo vestito?","Combien coûte cette robe ?","Où as-tu acheté cette robe ?","Cette robe est trop chère.","J'aime ce vêtement."),
 ("vocab","B1","nonostante","malgré","pendant","avant","donc"),
 ("vocab","B1","raggiungere","atteindre","oublier","refuser","prêter"),
 ("vocab","B1","quotidiano","quotidien","rare","ancien","solide"),
 ("grammar","B1","Se avessi più tempo, ___ di più.","leggerei","leggo","leggerò","ho letto"),
 ("grammar","B1","Penso che lui ___ ragione.","abbia","ha","avrà","aveva"),
 ("grammar","B1","Questo è il libro di ___ ti ho parlato.","cui","che","quale","chi"),
 ("reading","B1","Se non fosse stato per il tuo aiuto, non ce l'avrei fatta.","Sans ton aide, je n'y serais pas arrivé.","Grâce à ton aide, j'y suis arrivé.","Je n'ai pas eu besoin de ton aide.","Tu n'as pas voulu m'aider."),
 ("reading","B1","Mi sono trasferito qui da due anni, ma non mi sono ancora abituato al clima.","Je me suis installé ici il y a deux ans mais je ne me suis pas encore habitué au climat.","Je vais déménager dans deux ans à cause du climat.","J'aime beaucoup le climat d'ici depuis deux ans.","Je viens d'arriver et le climat me plaît."),
 ("listening","B1","Dovresti parlarne con il tuo capo prima di decidere.","Tu devrais en parler à ton chef avant de décider.","Tu as parlé à ton chef après avoir décidé.","Ton chef a décidé sans toi.","Je vais parler à ton chef."),
 ("listening","B1","Non sono ancora riuscito a trovare un appartamento.","Je n'ai pas encore réussi à trouver un appartement.","J'ai déjà trouvé un appartement.","Je n'ai pas besoin d'appartement.","Mon appartement est trop cher."),
 ("vocab","B2","sebbene","bien que","parce que","afin que","à moins que"),
 ("vocab","B2","imprescindibile","indispensable","impossible","imprécis","imprévisible"),
 ("vocab","B2","affidabile","fiable","agréable","rapide","flexible"),
 ("grammar","B2","Sebbene ___ stanco, ha continuato a lavorare.","fosse","era","sarà","è stato"),
 ("grammar","B2","Se l'avessi saputo, te l'___ detto.","avrei","ho","avevo","avessi"),
 ("grammar","B2","È un problema ___ soluzione non è semplice.","la cui","di cui","che","cui"),
 ("reading","B2","Nonostante le difficoltà, il progetto è stato portato a termine nei tempi previsti.","Malgré les difficultés, le projet a été mené à terme dans les délais.","À cause des difficultés, le projet a été abandonné.","Le projet n'a pas rencontré de difficultés.","Le projet est en retard sur le calendrier."),
 ("reading","B2","L'azienda ha deciso di ridurre i costi senza rinunciare alla qualità.","L'entreprise a décidé de réduire les coûts sans renoncer à la qualité.","L'entreprise a augmenté ses prix pour améliorer la qualité.","L'entreprise a renoncé à la qualité pour réduire les coûts.","L'entreprise ne contrôle plus ses coûts."),
 ("listening","B2","Avrei preferito che tu mi avessi avvertito in anticipo.","J'aurais préféré que tu me préviennes à l'avance.","Je préfère que tu me préviennes demain.","Tu m'as prévenu trop tard et je suis content.","Je t'ai prévenu hier."),
 ("listening","B2","Per quanto mi riguarda, la questione è chiusa.","En ce qui me concerne, la question est close.","Cette question me concerne beaucoup.","Je ne suis pas concerné par la question.","La question reste ouverte."),
]
EN = [
 ("vocab","A1","house","maison","voiture","rue","chat"),
 ("vocab","A1","water","eau","lait","pain","vin"),
 ("vocab","A1","friend","ami","frère","voisin","patron"),
 ("grammar","A1","I ___ French.","am","is","are","be"),
 ("grammar","A1","She ___ two brothers.","has","have","is","haves"),
 ("grammar","A1","I ___ like coffee.","don't","doesn't","not","no"),
 ("reading","A1","Where is the station?","Où est la gare ?","Quelle heure est-il ?","Combien ça coûte ?","Comment vas-tu ?"),
 ("reading","A1","I would like a coffee, please.","Je voudrais un café, s'il vous plaît.","J'aime le café.","Où est le café ?","Il boit un café."),
 ("listening","A1","How are you today?","Comment vas-tu aujourd'hui ?","Où vas-tu aujourd'hui ?","Qui es-tu ?","Quel jour sommes-nous ?"),
 ("listening","A1","My name is Luke.","Je m'appelle Luke.","J'habite chez Luke.","Je cherche Luke.","Luke est mon frère."),
 ("vocab","A2","ticket","billet","valise","clé","carte"),
 ("vocab","A2","week","semaine","mois","année","heure"),
 ("vocab","A2","surname","nom de famille","prénom","adresse","âge"),
 ("grammar","A2","Yesterday I ___ to the cinema.","went","go","going","goes"),
 ("grammar","A2","He ___ TV when I called.","was watching","watches","watch","has watch"),
 ("grammar","A2","This book is ___ than that one.","more interesting","most interesting","interestinger","more interested"),
 ("reading","A2","I missed the train and had to wait for an hour.","J'ai raté le train et j'ai dû attendre une heure.","J'ai pris le train et j'ai attendu une heure.","Le train est parti à l'heure.","Je vais prendre le train dans une heure."),
 ("reading","A2","I don't work tomorrow because it's a holiday.","Je ne travaille pas demain car c'est férié.","Demain je travaille toute la journée.","Hier je n'ai pas travaillé.","Il y a une fête chez moi demain."),
 ("listening","A2","I'd like to book a table for tonight.","Je voudrais réserver une table pour ce soir.","Je voudrais acheter une table.","Nous avons mangé hier soir.","La table est réservée pour demain."),
 ("listening","A2","How much does this dress cost?","Combien coûte cette robe ?","Où as-tu acheté cette robe ?","Cette robe est trop chère.","J'aime ce vêtement."),
 ("vocab","B1","although","bien que","pendant","avant","donc"),
 ("vocab","B1","achieve","atteindre / réaliser","oublier","refuser","prêter"),
 ("vocab","B1","daily","quotidien","rare","ancien","solide"),
 ("grammar","B1","If I had more time, I ___ more.","would read","will read","read","am reading"),
 ("grammar","B1","I have lived here ___ two years.","for","since","during","from"),
 ("grammar","B1","This is the book ___ I told you about.","that","what","who","where"),
 ("reading","B1","If it hadn't been for your help, I wouldn't have made it.","Sans ton aide, je n'y serais pas arrivé.","Grâce à ton aide, j'y suis arrivé.","Je n'ai pas eu besoin de ton aide.","Tu n'as pas voulu m'aider."),
 ("reading","B1","I moved here two years ago, but I still haven't got used to the weather.","J'ai déménagé ici il y a deux ans mais je ne me suis toujours pas habitué au temps.","Je vais déménager dans deux ans à cause du temps.","J'adore le temps d'ici depuis deux ans.","Je viens d'arriver et le temps me plaît."),
 ("listening","B1","You should talk to your boss before you decide.","Tu devrais parler à ton chef avant de décider.","Tu as parlé à ton chef après avoir décidé.","Ton chef a décidé sans toi.","Je vais parler à ton chef."),
 ("listening","B1","I haven't managed to find a flat yet.","Je n'ai pas encore réussi à trouver un appartement.","J'ai déjà trouvé un appartement.","Je n'ai pas besoin d'appartement.","Mon appartement est trop cher."),
 ("vocab","B2","nevertheless","néanmoins","jamais","ailleurs","autrefois"),
 ("vocab","B2","reliable","fiable","agréable","rapide","flexible"),
 ("vocab","B2","reluctant","réticent","fatigué","reconnaissant","impatient"),
 ("grammar","B2","Had I known, I ___ told you.","would have","will have","had","would"),
 ("grammar","B2","He suggested that she ___ a doctor.","see","sees","saw","seeing"),
 ("grammar","B2","It's a problem ___ solution isn't simple.","whose","who's","which","of what"),
 ("reading","B2","Despite the difficulties, the project was completed on schedule.","Malgré les difficultés, le projet a été terminé dans les délais.","À cause des difficultés, le projet a été abandonné.","Le projet n'a pas rencontré de difficultés.","Le projet est en retard sur le calendrier."),
 ("reading","B2","The company decided to cut costs without giving up quality.","L'entreprise a décidé de réduire les coûts sans renoncer à la qualité.","L'entreprise a augmenté ses prix pour améliorer la qualité.","L'entreprise a renoncé à la qualité pour réduire les coûts.","L'entreprise ne contrôle plus ses coûts."),
 ("listening","B2","I would have preferred it if you had warned me in advance.","J'aurais préféré que tu me préviennes à l'avance.","Je préfère que tu me préviennes demain.","Tu m'as prévenu trop tard et je suis content.","Je t'ai prévenu hier."),
 ("listening","B2","As far as I'm concerned, the matter is closed.","En ce qui me concerne, la question est close.","Cette question me concerne beaucoup.","Je ne suis pas concerné par la question.","La question reste ouverte."),
]

def build(lang, items):
    rnd = random.Random(7)
    out = []
    for n, (typ, lvl, text, good, *bad) in enumerate(items, 1):
        choices = [good] + bad
        rnd.shuffle(choices)
        out.append({"id": f"q{n}", "type": typ, "level": lvl, "prompt": PROMPTS[typ], "text": text,
                    "choices": choices, "answer": choices.index(good), "reviewed": False})
    return out

if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    for lang, items in (("it", IT), ("en", EN)):
        data = build(lang, items)
        (here / "langs" / lang / "placement.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
        print(lang, len(data))
