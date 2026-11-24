export interface Branch {
  key: string;
  label: string;
  query: string;
  urgency: string;
  offer: string;
}

export const WINTER_BRANCHES: Branch[] = [
  { key: 'heizung', label: 'Heizung & Sanitär', query: 'Heizung Sanitär Notdienst', urgency: 'Heizungsausfall, Winter', offer: 'AI Receptionist' },
  { key: 'dachdecker', label: 'Dachdecker', query: 'Dachdecker', urgency: 'Sturm- und Wasserschäden', offer: 'AI Receptionist' },
  { key: 'klempnerei', label: 'Klempnerei / Rohrleitung', query: 'Klempnerei Rohrreinigung Notdienst', urgency: 'Rohrbruch, Wasserschaden', offer: 'AI Receptionist' },
  { key: 'elektriker', label: 'Elektriker', query: 'Elektriker Notdienst', urgency: 'Stromausfall, Heizungselektrik', offer: 'AI Receptionist' },
  { key: 'schaedlinge', label: 'Schädlingsbekämpfung', query: 'Schädlingsbekämpfung', urgency: 'Nagetiere im Winter', offer: 'AI Receptionist' },
  { key: 'abschleppen', label: 'Abschleppdienst', query: 'Abschleppdienst 24 Stunden', urgency: 'Unwetter, Pannen', offer: 'AI Receptionist' },
  { key: 'baumpflege', label: 'Baumfällung / Landschaftsbau', query: 'Baumfällung Landschaftsbau', urgency: 'Sturmschäden an Bäumen', offer: 'AI Receptionist' },
  { key: 'kfz', label: 'Kfz-Werkstatt / Autoreparatur', query: 'Kfz Werkstatt Autoreparatur', urgency: 'Batterie, Reifen, Wintercheck', offer: 'AI Receptionist' },
];
