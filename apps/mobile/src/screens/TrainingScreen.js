import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import { useCompany } from '../services/company';
import { Screen, Title } from '../components/ui';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

const PITCH = {
  donation: [
    'Présentez-vous et montrez votre badge avant toute chose : « Bonjour, je m’appelle Karim, je passe pour l’Association Khouna. »',
    'Une phrase sur la cause, une sur ce que le don change concrètement. Pas plus de 20 secondes.',
    'Proposez un montant précis plutôt que « ce que vous voulez » : « Beaucoup de voisins donnent 20 $. »',
    'Remerciez de la même façon, que la réponse soit oui ou non. On repasse peut-être l’an prochain.',
  ],
  sale: [
    'Présentez-vous, montrez votre badge, puis le produit dans la main : on achète ce qu’on voit.',
    'Posez une question avant de parler du produit : « Vous utilisez quoi pour la cuisine en ce moment ? »',
    'Proposez l’ensemble avant le produit seul : le panier moyen double sans effort.',
    'Annoncez le total à voix haute avant d’encaisser. Pas de surprise, pas d’annulation.',
  ],
  subscription: [
    'Présentez-vous et dites tout de suite pourquoi vous êtes dans la rue : « On installe la fibre dans le quartier cette semaine. »',
    'Demandez ce que la personne paie aujourd’hui avant de proposer un forfait.',
    'Recommandez un seul forfait, celui qui répond à son besoin, pas le plus cher.',
    'Vérifiez le nom, le téléphone et l’email avec elle avant de valider : un contrat mal saisi est perdu.',
  ],
  lead: [
    'Présentez-vous et précisez que vous ne vendez rien aujourd’hui : vous proposez une étude gratuite.',
    'Repérez un détail de la maison (toit, fenêtres, chauffage) et partez de là.',
    'Proposez deux créneaux précis plutôt que « quand vous voulez ».',
    'Confirmez le rendez-vous à voix haute et laissez une carte avec la date écrite dessus.',
  ],
};

const OBJECTIONS = {
  donation: [['« Je donne déjà ailleurs. »', 'C’est super. Beaucoup de nos donateurs soutiennent plusieurs causes ; même 10 $ comptent.'], ['« Je n’ai pas d’argent sur moi. »', 'Carte ou virement fonctionnent aussi. Sinon, proposez de repasser et enregistrez un rappel.']],
  sale: [['« C’est trop cher. »', 'Comparez au prix par utilisation, puis proposez le produit seul plutôt que l’ensemble.'], ['« Je vais réfléchir. »', 'Laissez la fiche produit et enregistrez « À revoir » avec un rappel dans deux jours.']],
  subscription: [['« Je suis déjà engagé ailleurs. »', 'Demandez la date de fin du contrat et programmez un rappel une semaine avant.'], ['« Je dois en parler à mon conjoint. »', 'Proposez de repasser quand vous serez tous les deux, enregistrez le rappel à l’heure dite.']],
  lead: [['« Je n’ai pas le temps. »', 'L’étude dure 30 minutes et peut se faire un samedi. Proposez deux créneaux.'], ['« On va me harceler au téléphone. »', 'Un seul appel, pour confirmer le rendez-vous. C’est tout.']],
};

function sections(kind) {
  return [
    { id: 'pitch', title: 'Les 30 premières secondes', body: PITCH[kind] || PITCH.donation },
    { id: 'objections', title: 'Répondre aux objections', pairs: OBJECTIONS[kind] || OBJECTIONS.donation },
    {
      id: 'app', title: 'Utiliser Nova pendant la tournée', body: [
        'Appuyez sur « Démarrer » dans Missions au début de la tournée : le bureau vous voit sur la carte.',
        '« Prochaine porte » choisit d’abord les rappels prévus, puis l’adresse la plus proche.',
        'Enregistrez chaque porte, même les absents : c’est ce qui permet de repasser au bon moment.',
        'Sans réseau, rien n’est perdu : les visites partent toutes seules dès que la connexion revient.',
      ],
    },
    {
      id: 'safety', title: 'Sécurité', body: [
        'N’entrez jamais chez quelqu’un, même invité. Tout se fait sur le pas de la porte.',
        'Ne gardez pas plus de 200 $ en espèces sur vous : déposez au bureau à la pause.',
        'Une situation vous met mal à l’aise ? Partez, puis appelez votre superviseur.',
        'Terminez la tournée dans l’app quand vous rentrez, pour que le bureau sache que vous êtes parti.',
      ],
    },
    {
      id: 'data', title: 'Données des clients', body: [
        'Ne notez que ce qui sert : nom, téléphone, email, et une note utile pour la prochaine visite.',
        'Jamais de numéro de carte dans les notes. Les paiements par carte passent par le terminal.',
        'Si quelqu’un demande à ne plus être sollicité, marquez « Refusé » et écrivez-le dans la note.',
      ],
    },
  ];
}

export default function TrainingScreen() {
  const { user } = useAuth();
  const company = useCompany(user?.collectorId);
  const kind = company?.kind || 'donation';
  const firstName = (user?.name || '').split(/\s+/)[0] || 'Sam';
  const list = sections(kind);
  const storeKey = `@nova_guide_read_${kind}`;
  const [open, setOpen] = useState('pitch');
  const [read, setRead] = useState({});

  useEffect(() => {
    AsyncStorage.getItem(storeKey).then((v) => setRead(v ? JSON.parse(v) : {})).catch(() => {});
  }, [storeKey]);

  const toggle = (id) => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setOpen(open === id ? null : id); };
  const markRead = (id) => {
    const next = { ...read, [id]: !read[id] };
    setRead(next);
    AsyncStorage.setItem(storeKey, JSON.stringify(next)).catch(() => {});
  };
  const count = list.filter((x) => read[x.id]).length;

  return (
    <Screen>
      <Title sub={company ? `Adapté à ${company.name}` : undefined}>Guide terrain</Title>
      <View style={s.progress}>
        {list.map((x) => <View key={x.id} style={[s.tick, read[x.id] && s.tickOn]} />)}
        <Text style={s.progressText}>{count} sur {list.length} lus</Text>
      </View>

      {list.map((sec) => {
        const isOpen = open === sec.id;
        return (
          <View key={sec.id} style={[s.card, isOpen && s.cardOpen]}>
            <TouchableOpacity style={s.head} onPress={() => toggle(sec.id)} accessibilityState={{ expanded: isOpen }}>
              <Text style={[s.headText, isOpen && { color: COLORS.white }]}>{sec.title}</Text>
              {read[sec.id] && !isOpen ? <Ionicons name="checkmark-circle" size={20} color={COLORS.ink} />
                : <Ionicons name={isOpen ? 'remove' : 'add'} size={20} color={isOpen ? COLORS.yellow : COLORS.ink} />}
            </TouchableOpacity>
            {isOpen && (
              <View style={{ paddingBottom: 6 }}>
                {sec.body?.map((t, i) => (
                  <View key={i} style={s.item}>
                    <Text style={s.num}>{i + 1}</Text>
                    <Text style={s.itemText}>{t.replace('Karim', firstName)}</Text>
                  </View>
                ))}
                {sec.pairs?.map(([q, a], i) => (
                  <View key={i} style={s.pair}>
                    <Text style={s.q}>{q}</Text>
                    <Text style={s.itemText}>{a}</Text>
                  </View>
                ))}
                <TouchableOpacity style={[s.readBtn, read[sec.id] && s.readBtnOn]} onPress={() => markRead(sec.id)}>
                  <Ionicons name={read[sec.id] ? 'checkmark' : 'ellipse-outline'} size={16} color={COLORS.ink} />
                  <Text style={s.readText}>{read[sec.id] ? 'Lu' : 'Marquer comme lu'}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}
    </Screen>
  );
}

const s = StyleSheet.create({
  progress: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, marginBottom: 6 },
  tick: { width: 22, height: 6, borderRadius: 3, backgroundColor: 'rgba(38,38,38,0.12)' },
  tickOn: { backgroundColor: COLORS.ink },
  progressText: { fontSize: 13, color: COLORS.textMuted, marginLeft: 6 },
  card: { backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 24, paddingHorizontal: 18, marginTop: 10 },
  cardOpen: { backgroundColor: COLORS.ink },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18 },
  headText: { fontSize: 16, color: COLORS.ink, flex: 1, paddingRight: 12 },
  item: { flexDirection: 'row', gap: 12, paddingVertical: 8 },
  num: { width: 18, fontSize: 13, color: COLORS.yellow, marginTop: 1 },
  itemText: { flex: 1, fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 21 },
  pair: { paddingVertical: 8 },
  q: { fontSize: 14, color: COLORS.yellow, marginBottom: 4 },
  readBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', height: 38, paddingHorizontal: 14, borderRadius: 999, backgroundColor: COLORS.white, marginTop: 10, marginBottom: 12 },
  readBtnOn: { backgroundColor: COLORS.yellow },
  readText: { fontSize: 13, color: COLORS.ink },
});
