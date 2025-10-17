const Company = require('../models/Company');

const romanianCompanies = [
  // Constructori Generali - Cluj
  {
    name: 'ProBuild Cluj',
    type: 'constructor',
    contact: { phone: '0264-XXX-XXX', email: 'contact@probuild-cluj.ro', website: 'probuild-cluj.ro' },
    location: { city: 'Cluj-Napoca', county: 'Cluj', radius: 80 },
    rating: { average: 4.8, count: 127 },
    verified: true,
    profile: {
      description: 'Constructor general cu experiență de peste 15 ani în construcții rezidențiale și comerciale. Specializați în case moderne și eco.',
      specialties: ['Case noi', 'Extensii', 'Renovări', 'Construcții eco'],
      yearsExperience: 15,
      teamSize: 25,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 89, projectsActive: 12, responseTime: 4, onTimeRate: 96 },
    pricing: { hourlyRate: 150, minProject: 50000 },
    availability: 'available',
  },
  {
    name: 'Titan Construct',
    type: 'constructor',
    contact: { phone: '0264-XXX-YYY', email: 'office@titan-construct.ro' },
    location: { city: 'Cluj-Napoca', county: 'Cluj', radius: 100 },
    rating: { average: 4.6, count: 94 },
    verified: true,
    profile: {
      description: 'Construcții la cheie, de la fundație la finisaje. Lucrăm cu materiale premium și oferim garanție extinsă.',
      specialties: ['Case la cheie', 'Vile', 'Structuri beton armat'],
      yearsExperience: 12,
      teamSize: 18,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 67, projectsActive: 8, responseTime: 6, onTimeRate: 94 },
    pricing: { hourlyRate: 140, minProject: 60000 },
    availability: 'available',
  },
  
  // Constructori - București
  {
    name: 'Elite Building Solutions',
    type: 'constructor',
    contact: { phone: '021-XXX-XXXX', email: 'contact@elitebuild.ro', website: 'elitebuild.ro' },
    location: { city: 'București', county: 'București', radius: 60 },
    rating: { average: 4.9, count: 203 },
    verified: true,
    profile: {
      description: 'Lider în construcții rezidențiale premium în zona București-Ilfov. Peste 20 de ani de experiență.',
      specialties: ['Vile de lux', 'Case smart', 'Design modern', 'Construcții verzi'],
      yearsExperience: 22,
      teamSize: 45,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 156, projectsActive: 18, responseTime: 3, onTimeRate: 98 },
    pricing: { hourlyRate: 180, minProject: 100000 },
    availability: 'available',
  },
  {
    name: 'Urban Construct SRL',
    type: 'constructor',
    contact: { phone: '021-YYY-YYYY', email: 'info@urbanconstruct.ro' },
    location: { city: 'București', county: 'București', radius: 50 },
    rating: { average: 4.5, count: 88 },
    verified: true,
    profile: {
      description: 'Specializați în renovări și extensii pentru proprietăți urbane. Lucrări rapide și curate.',
      specialties: ['Renovări', 'Extensii', 'Mansardări', 'Recompartimentări'],
      yearsExperience: 10,
      teamSize: 15,
    },
    documents: { hasInsurance: true, hasCertifications: false },
    stats: { projectsCompleted: 72, projectsActive: 9, responseTime: 8, onTimeRate: 91 },
    pricing: { hourlyRate: 120, minProject: 30000 },
    availability: 'busy',
  },
  
  // Arhitecți
  {
    name: 'Atelier de Arhitectură Modernă',
    type: 'arhitect',
    contact: { phone: '0264-AAA-AAAA', email: 'studio@ateliermoderna.ro', website: 'ateliermoderna.ro' },
    location: { city: 'Cluj-Napoca', county: 'Cluj', radius: 150 },
    rating: { average: 4.9, count: 76 },
    verified: true,
    profile: {
      description: 'Biroul de arhitectură specializat în design contemporan și construcții sustenabile. Premii naționale și internaționale.',
      specialties: ['Proiecte rezidențiale', 'Design modern', 'Arhitectură eco', 'Interioare'],
      yearsExperience: 18,
      teamSize: 8,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 134, projectsActive: 15, responseTime: 2, onTimeRate: 99 },
    pricing: { hourlyRate: 200, minProject: 8000 },
    availability: 'available',
  },
  
  // Electricieni
  {
    name: 'ElectroMax Services',
    type: 'electrician',
    contact: { phone: '0740-XXX-XXX', email: 'contact@electromax.ro' },
    location: { city: 'Cluj-Napoca', county: 'Cluj', radius: 50 },
    rating: { average: 4.7, count: 142 },
    verified: true,
    profile: {
      description: 'Instalații electrice complete pentru construcții noi și existente. Disponibili 24/7 pentru urgențe.',
      specialties: ['Instalații electrice', 'Panouri fotovoltaice', 'Sisteme smart home', 'Tablouri electrice'],
      yearsExperience: 14,
      teamSize: 12,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 298, projectsActive: 22, responseTime: 2, onTimeRate: 97 },
    pricing: { hourlyRate: 80, minProject: 5000 },
    availability: 'available',
  },
  
  // Instalatori
  {
    name: 'AquaTerm Instal',
    type: 'instalator',
    contact: { phone: '0745-YYY-YYY', email: 'office@aquaterm.ro' },
    location: { city: 'Cluj-Napoca', county: 'Cluj', radius: 60 },
    rating: { average: 4.6, count: 118 },
    verified: true,
    profile: {
      description: 'Instalații sanitare și termice de calitate. Lucrăm cu cele mai bune materiale de pe piață.',
      specialties: ['Instalații sanitare', 'Încălzire în pardoseală', 'Pompe de căldură', 'Centrale termice'],
      yearsExperience: 11,
      teamSize: 10,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 187, projectsActive: 14, responseTime: 4, onTimeRate: 95 },
    pricing: { hourlyRate: 75, minProject: 4000 },
    availability: 'available',
  },
  
  // Timișoara
  {
    name: 'Premium Construct Vest',
    type: 'constructor',
    contact: { phone: '0256-XXX-XXX', email: 'contact@premiumvest.ro' },
    location: { city: 'Timișoara', county: 'Timiș', radius: 70 },
    rating: { average: 4.7, count: 96 },
    verified: true,
    profile: {
      description: 'Constructor de top în vestul țării. Specializați în case moderne și efficient energetic.',
      specialties: ['Case eficiente energetic', 'Vile', 'Case pasive'],
      yearsExperience: 13,
      teamSize: 20,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 81, projectsActive: 11, responseTime: 5, onTimeRate: 94 },
    pricing: { hourlyRate: 145, minProject: 55000 },
    availability: 'available',
  },
  
  // Brașov
  {
    name: 'Carpathian Builders',
    type: 'constructor',
    contact: { phone: '0268-XXX-XXX', email: 'office@carpathianbuilders.ro', website: 'carpathianbuilders.ro' },
    location: { city: 'Brașov', county: 'Brașov', radius: 80 },
    rating: { average: 4.8, count: 112 },
    verified: true,
    profile: {
      description: 'Construcții montane de calitate. Experți în case din lemn și case tradiționale cu design modern.',
      specialties: ['Case din lemn', 'Cabane montane', 'Șale tradiționale', 'Renovări case vechi'],
      yearsExperience: 16,
      teamSize: 22,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 93, projectsActive: 10, responseTime: 6, onTimeRate: 96 },
    pricing: { hourlyRate: 135, minProject: 45000 },
    availability: 'available',
  },
  
  // Iași
  {
    name: 'Moldova House Building',
    type: 'constructor',
    contact: { phone: '0232-XXX-XXX', email: 'contact@moldovahouse.ro' },
    location: { city: 'Iași', county: 'Iași', radius: 60 },
    rating: { average: 4.5, count: 74 },
    verified: true,
    profile: {
      description: 'Construcții rezidențiale în zona Moldovei. Prețuri competitive și calitate garantată.',
      specialties: ['Case la cheie', 'Renovări', 'Garduri', 'Amenajări'],
      yearsExperience: 9,
      teamSize: 14,
    },
    documents: { hasInsurance: true, hasCertifications: false },
    stats: { projectsCompleted: 58, projectsActive: 7, responseTime: 12, onTimeRate: 89 },
    pricing: { hourlyRate: 110, minProject: 35000 },
    availability: 'available',
  },
  
  // Constanța
  {
    name: 'Seaside Construction',
    type: 'constructor',
    contact: { phone: '0241-XXX-XXX', email: 'info@seasideconstruct.ro' },
    location: { city: 'Constanța', county: 'Constanța', radius: 50 },
    rating: { average: 4.6, count: 83 },
    verified: true,
    profile: {
      description: 'Specializați în construcții rezidențiale la mare. Experiență cu condițiile climatice specifice litoralului.',
      specialties: ['Case la mare', 'Rezistență la umiditate', 'Terase', 'Piscine'],
      yearsExperience: 11,
      teamSize: 16,
    },
    documents: { hasInsurance: true, hasCertifications: true },
    stats: { projectsCompleted: 69, projectsActive: 8, responseTime: 7, onTimeRate: 93 },
    pricing: { hourlyRate: 130, minProject: 40000 },
    availability: 'available',
  },
];

async function seedCompanies() {
  try {
    // Verifică dacă există deja companii
    const count = await Company.countDocuments();
    if (count > 0) {
      console.log(`✅ Există deja ${count} companii în baza de date`);
      return;
    }

    // Inserează companiile
    await Company.insertMany(romanianCompanies);
    console.log(`✅ ${romanianCompanies.length} companii au fost adăugate cu succes!`);
  } catch (error) {
    console.error('❌ Eroare la seed-uirea companiilor:', error);
  }
}

module.exports = { seedCompanies };