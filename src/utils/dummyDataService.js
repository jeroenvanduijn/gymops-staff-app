/**
 * Dummy Data Service for GymOps Staff App Demo
 * Replaces Google Sheets Service — returns hardcoded demo data
 * Mirrors the same API surface as googleSheetsService.js
 */

class DummyDataService {
  constructor() {
    // In-memory store for demo actions
    this._policyCompletions = [];
    this._trainingProgress = [];
    this._checklistLogs = [];
    this._maintenanceLogs = [];
  }

  // ─── Checklist Tasks ──────────────────────────────────────────

  async getOpeningTasks() {
    return [
      { id: 'o1', description: 'Verlichting aanzetten in alle ruimtes', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Alle lampen in de trainingsruimte, kleedkamers en lounge.', days: 'All' },
      { id: 'o2', description: 'Thermostaat instellen op 20°C', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: null, days: 'All' },
      { id: 'o3', description: 'Muziek aanzetten via Sonos', videoUrl: null, photoUrl: null, required: false, section: 'lounge', explanation: 'Kies de "Gym Vibes" playlist.', days: 'All' },
      { id: 'o4', description: 'Koffiemachine aanzetten en checken', videoUrl: null, photoUrl: null, required: true, section: 'lounge', explanation: 'Check bonen, water en lekbak.', days: 'All' },
      { id: 'o5', description: 'Toiletten checken op schoonheid', videoUrl: null, photoUrl: null, required: true, section: 'toilets', explanation: null, days: 'All' },
      { id: 'o6', description: 'Kleedkamers checken', videoUrl: null, photoUrl: null, required: true, section: 'changing room', explanation: 'Handdoeken aanvullen indien nodig.', days: 'All' },
      { id: 'o7', description: 'Equipment check: barbells, dumbbells, rigs', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Controleer of alles op zijn plek staat.', days: 'All' },
      { id: 'o8', description: 'Whiteboard updaten met WOD', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: null, days: 'All' },
    ];
  }

  async getClosingTasks() {
    return [
      { id: 'c1', description: 'Alle equipment opruimen en terugzetten', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Barbells in het rek, platen gesorteerd.', days: 'All' },
      { id: 'c2', description: 'Gym floor dweilen', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Gebruik de vloerreiniger in het hok.', days: 'All' },
      { id: 'c3', description: 'Toiletten schoonmaken', videoUrl: null, photoUrl: null, required: true, section: 'toilets', explanation: null, days: 'All' },
      { id: 'c4', description: 'Koffiemachine uitzetten en schoonmaken', videoUrl: null, photoUrl: null, required: true, section: 'lounge', explanation: null, days: 'All' },
      { id: 'c5', description: 'Alle lichten uit', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Behalve de noodverlichting.', days: 'All' },
      { id: 'c6', description: 'Deuren en ramen sluiten', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Controleer alle uitgangen.', days: 'All' },
      { id: 'c7', description: 'Alarm inschakelen', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Code: zie instructie in coach room.', days: 'All' },
    ];
  }

  async getEndOfShiftTasks() {
    return [
      { id: 's1', description: 'Overdracht notities schrijven', videoUrl: null, photoUrl: null, required: true, section: 'coach room', explanation: 'Wat moet de volgende coach weten?', days: 'All' },
      { id: 's2', description: 'Losse spullen opruimen in de lounge', videoUrl: null, photoUrl: null, required: false, section: 'lounge', explanation: null, days: 'All' },
      { id: 's3', description: 'Schoonmaakmiddelen aanvullen', videoUrl: null, photoUrl: null, required: false, section: 'gym floor', explanation: 'Sprays, doeken etc.', days: 'All' },
      { id: 's4', description: 'Check of er achtergebleven spullen van leden zijn', videoUrl: null, photoUrl: null, required: true, section: 'gym floor', explanation: 'Leg ze in de lost & found bak.', days: 'All' },
    ];
  }

  // ─── Messages ──────────────────────────────────────────────

  async getManagementMessage() {
    return {
      title: 'Welkom bij de GymOps Demo!',
      message: 'Dit is een demonstratie van de Staff App. Alle data is fictief. Gebruik deze omgeving om te zien hoe de app werkt voor jouw gym.',
    };
  }

  async getPersonalMessage(_spreadsheetId, _userEmail) {
    return 'Hoi Demo Coach! Fijn dat je de Staff App aan het uitproberen bent. Klik gerust rond — alles is dummy data. 💪';
  }

  async getSectionMessages() {
    return {
      'gym floor': 'Let op: Rig 3 is momenteel in onderhoud. Gebruik rig 1 of 2.',
      'lounge': 'Nieuwe koffiebonen staan in het magazijn, bovenste plank.',
      'toilets': 'Op maandag extra toiletpapier aanvullen.',
    };
  }

  // ─── Auth / User ──────────────────────────────────────────

  async isUserAllowed() {
    return true;
  }

  async getUserPermissions() {
    return {
      allowed: true,
      kpis: null, // null means show all
    };
  }

  async logLogin() {
    return true;
  }

  // ─── Coaching Feedback ──────────────────────────────────────

  async getCoachingFeedback() {
    const coaches = ['Demo Coach', 'Sarah', 'Mike', 'Lisa'];
    const workouts = ['Fran', 'Grace', 'Helen', 'Cindy', 'Murph'];
    const feedbackTexts = [
      'Geweldige les! Goede uitleg van de technieken.',
      'Top coaching, echt motiverend!',
      'Heel fijne sfeer, bedankt!',
      'Goede scaling opties aangeboden.',
      'Leuke warmup vandaag!',
      'Perfect getimed, goede flow.',
      '',
      'Mooie variatie in de workout.',
    ];

    const items = [];
    for (let i = 0; i < 40; i++) {
      const daysAgo = Math.floor(i / 3);
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);

      const coach = coaches[i % coaches.length];
      items.push({
        coachQuestion: `Who was your coach for today's class?: ${coach}`,
        coaches: [coach],
        workoutRating: 3 + Math.random() * 2,
        coachingRating: 3.5 + Math.random() * 1.5,
        cleanlinessRating: 3 + Math.random() * 2,
        feedbackText: feedbackTexts[i % feedbackTexts.length],
        submissionDate: date.toLocaleDateString('nl-NL'),
        timestamp: date.toLocaleDateString('nl-NL'),
      });
    }
    return items;
  }

  // ─── Checklist Submission ─────────────────────────────────

  async submitChecklist(spreadsheetId, data) {
    this._checklistLogs.push({ ...data, timestamp: new Date().toISOString() });
    console.log('📝 [DEMO] Checklist submitted:', data.type);
    return true;
  }

  // ─── KPI Data ──────────────────────────────────────────────

  async getKPISalesData() {
    const data = [];
    for (let w = 1; w <= 12; w++) {
      const date = new Date();
      date.setDate(date.getDate() - (12 - w) * 7);
      data.push({
        date: date.toLocaleDateString('nl-NL'),
        week: w,
        leads: Math.floor(15 + Math.random() * 10),
        intakes: Math.floor(8 + Math.random() * 6),
        showAantal: Math.floor(6 + Math.random() * 5),
        won: Math.floor(4 + Math.random() * 4),
        targetLeads: 20,
        targetIntakes: 12,
        targetShowRate: 80,
        targetWon: 8,
      });
    }
    return data;
  }

  async getKPIGMData() {
    const data = [];
    for (let w = 1; w <= 12; w++) {
      const date = new Date();
      date.setDate(date.getDate() - (12 - w) * 7);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 6);
      data.push({
        jaar: date.getFullYear(),
        week: w,
        startDatum: date.toLocaleDateString('nl-NL'),
        eindDatum: endDate.toLocaleDateString('nl-NL'),
        retentiePercentage: 92 + Math.random() * 5,
        retentieNieuw: Math.floor(3 + Math.random() * 4),
        retentieActief: Math.floor(180 + Math.random() * 20),
        nettoNieuw: Math.floor(4 + Math.random() * 4),
        nettoOpgezegd: Math.floor(1 + Math.random() * 3),
        nettoOntwikkeling: Math.floor(1 + Math.random() * 3),
        bezettingPercentage: 65 + Math.random() * 20,
        bezettingAanwezigen: Math.floor(140 + Math.random() * 40),
        bezettingCapaciteit: 240,
        goalReviews: Math.floor(2 + Math.random() * 5),
        getShredded: Math.floor(20 + Math.random() * 10),
        unlock: Math.floor(30 + Math.random() * 15),
        teen: Math.floor(5 + Math.random() * 5),
        kickstarters: Math.floor(8 + Math.random() * 5),
        resterende: Math.floor(120 + Math.random() * 20),
      });
    }
    return data;
  }

  async getKPICEOData() {
    const months = ['Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni', 'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'];
    const data = [];
    const year = new Date().getFullYear();
    for (let m = 0; m < 12; m++) {
      const omzetDoel = 45000 + Math.floor(Math.random() * 5000);
      const omzet = omzetDoel - 3000 + Math.floor(Math.random() * 8000);
      const ebitda = omzet * (0.1 + Math.random() * 0.15);
      data.push({
        maand: months[m],
        jaar: year,
        omzet,
        omzetDoel,
        omzetAfwijking: omzet - omzetDoel,
        omzetAfwijkingPercentage: ((omzet - omzetDoel) / omzetDoel) * 100,
        ebitda,
        ebitdaMarge: (ebitda / omzet) * 100,
        ebitdaDoel: 15,
        ebitdaAfwijking: (ebitda / omzet) * 100 - 15,
        netto: ebitda * 0.7,
        afschrijvingen: 2500,
        rente: 800,
      });
    }
    return data;
  }

  async getKPILCoachData() {
    const data = [];
    const year = new Date().getFullYear();
    for (let w = 1; w <= 12; w++) {
      const target = 32;
      const actual = 28 + Math.floor(Math.random() * 8);
      data.push({
        jaar: year,
        week: w,
        startDatum: `Week ${w}`,
        target,
        actual,
        vakantie: Math.random() > 0.8 ? 8 : 0,
        ziek: Math.random() > 0.9 ? 4 : 0,
        billableCompensatie: 0,
        verschil: actual - target,
        percentage: (actual / target) * 100,
      });
    }
    return data;
  }

  async getKPICoachingData() {
    return [];
  }

  async getGoogleReviews() {
    return [
      { naam: 'Jan de Vries', rating: 5, datum: '01/03/2026', review: 'Fantastische gym! Goede coaches en leuke community.' },
      { naam: 'Maria Jansen', rating: 5, datum: '25/02/2026', review: 'Beste plek om te trainen. Heel persoonlijke begeleiding.' },
      { naam: 'Thomas Bakker', rating: 4, datum: '20/02/2026', review: 'Fijne sfeer en goed materiaal. Soms wat druk.' },
      { naam: 'Sophie Visser', rating: 5, datum: '15/02/2026', review: 'Al 2 jaar lid en nog steeds blij!' },
      { naam: 'Peter Mulder', rating: 4, datum: '10/02/2026', review: 'Goede lessen, leuke groep mensen.' },
    ];
  }

  // ─── Important Links ──────────────────────────────────────

  async getImportantLinks() {
    return [
      { title: 'Lesrooster', description: 'Bekijk het actuele lesrooster', url: '#' },
      { title: 'Noodprocedures', description: 'Protocol bij calamiteiten', url: '#' },
      { title: 'Schoonmaakprotocol', description: 'Stap-voor-stap schoonmaakinstructies', url: '#' },
      { title: 'Equipment Handleidingen', description: 'Handleidingen voor alle apparatuur', url: '#' },
      { title: 'HR Portaal', description: 'Verlof aanvragen en roosters', url: '#' },
      { title: 'Social Media Richtlijnen', description: 'Richtlijnen voor posts op social media', url: '#' },
    ];
  }

  // ─── Policies ──────────────────────────────────────────────

  async getPolicies() {
    return [
      { id: 'POL001', title: 'Veiligheidsprotocol Gym Floor', description: 'Alle veiligheidsregels voor de trainingsruimte.', contentUrl: '#', version: '2.0', createdDate: '2026-01-15', active: true, requiredFor: 'All' },
      { id: 'POL002', title: 'EHBO Procedure', description: 'Stappen bij blessures en noodgevallen.', contentUrl: '#', version: '1.5', createdDate: '2026-02-01', active: true, requiredFor: 'All' },
      { id: 'POL003', title: 'Privacy & AVG Beleid', description: 'Hoe we omgaan met persoonsgegevens.', contentUrl: '#', version: '1.0', createdDate: '2026-01-01', active: true, requiredFor: 'All' },
    ];
  }

  async getPolicyCompletions(_spreadsheetId, _userEmail) {
    return this._policyCompletions;
  }

  async getUnreadPolicies(_spreadsheetId, userEmail) {
    const allPolicies = await this.getPolicies();
    return allPolicies.filter(policy => {
      const hasRead = this._policyCompletions.some(
        c => c.policyId === policy.id && c.version === policy.version
      );
      return !hasRead;
    });
  }

  async getUnreadPoliciesCount(_spreadsheetId, userEmail) {
    const unread = await this.getUnreadPolicies(_spreadsheetId, userEmail);
    return unread.length;
  }

  async confirmPolicyCompletion(_spreadsheetId, policyId, version, userEmail) {
    this._policyCompletions.push({
      timestamp: new Date().toISOString(),
      policyId,
      version,
      userEmail,
      completedDate: new Date().toLocaleString('nl-NL'),
    });
    console.log(`📝 [DEMO] Policy ${policyId} v${version} marked as read`);
    return true;
  }

  // ─── Training Modules ──────────────────────────────────────

  async getTrainingModules() {
    return [
      { id: 'TM001', title: 'Onboarding Nieuwe Coach', description: 'Alles wat je moet weten om te starten als coach.', category: 'Onboarding', active: true, order: 1 },
      { id: 'TM002', title: 'Scaling & Modificaties', description: 'Hoe je workouts aanpast voor verschillende levels.', category: 'Coaching', active: true, order: 2 },
      { id: 'TM003', title: 'Eerste Hulp bij Blessures', description: 'Basis EHBO kennis voor in de gym.', category: 'Veiligheid', active: true, order: 3 },
    ];
  }

  async getTrainingSteps(_spreadsheetId, moduleId) {
    const steps = {
      TM001: [
        { moduleId: 'TM001', stepId: 'TM001-S1', stepNumber: 1, title: 'Welkom & Introductie', description: 'Kennismaking met het team en de faciliteiten.', contentUrl: '#', required: true },
        { moduleId: 'TM001', stepId: 'TM001-S2', stepNumber: 2, title: 'Systemen & Tools', description: 'Leer de software en tools die we gebruiken.', contentUrl: '#', required: true },
        { moduleId: 'TM001', stepId: 'TM001-S3', stepNumber: 3, title: 'Eerste Les Geven', description: 'Schaduwdraaien en je eerste eigen les.', contentUrl: '#', required: true },
      ],
      TM002: [
        { moduleId: 'TM002', stepId: 'TM002-S1', stepNumber: 1, title: 'Scaling Principes', description: 'Basisprincipes van het schalen van workouts.', contentUrl: '#', required: true },
        { moduleId: 'TM002', stepId: 'TM002-S2', stepNumber: 2, title: 'Veelvoorkomende Blessures', description: 'Herken en voorkom veelvoorkomende blessures.', contentUrl: '#', required: true },
      ],
      TM003: [
        { moduleId: 'TM003', stepId: 'TM003-S1', stepNumber: 1, title: 'Basis EHBO', description: 'De basis van eerste hulp.', contentUrl: '#', required: true },
        { moduleId: 'TM003', stepId: 'TM003-S2', stepNumber: 2, title: 'AED Gebruik', description: 'Hoe gebruik je de AED?', contentUrl: '#', required: true },
      ],
    };
    return steps[moduleId] || [];
  }

  async getTrainingAccess() {
    return ['TM001', 'TM002', 'TM003'];
  }

  async getTrainingProgress(_spreadsheetId, _userEmail) {
    return this._trainingProgress;
  }

  async completeTrainingStep(_spreadsheetId, userEmail, moduleId, stepId) {
    this._trainingProgress.push({
      timestamp: new Date().toISOString(),
      moduleId,
      stepId,
    });
    console.log(`📝 [DEMO] Training step ${stepId} completed`);
    return true;
  }

  // ─── Note History ──────────────────────────────────────────

  async getNoteHistory(_spreadsheetId, noteType, limit = 10) {
    const notes = {
      lounge: [
        { text: 'Koffiebonen aangevuld.', timestamp: new Date(Date.now() - 86400000).toISOString(), userName: 'Sarah' },
        { text: 'Koelkast schoongemaakt.', timestamp: new Date(Date.now() - 172800000).toISOString(), userName: 'Mike' },
      ],
      toilets: [
        { text: 'Toiletpapier aangevuld.', timestamp: new Date(Date.now() - 43200000).toISOString(), userName: 'Demo Coach' },
        { text: 'Zeep bijgevuld in beide toiletten.', timestamp: new Date(Date.now() - 129600000).toISOString(), userName: 'Lisa' },
      ],
      memberwins: [
        { text: 'Jan heeft zijn eerste muscle-up gedaan! 🎉', timestamp: new Date(Date.now() - 86400000).toISOString(), userName: 'Demo Coach' },
        { text: 'Maria PR op deadlift: 100kg!', timestamp: new Date(Date.now() - 172800000).toISOString(), userName: 'Sarah' },
      ],
      injuries: [
        { text: 'Thomas klaagde over schouderpijn na overhead squats. Geadviseerd om fysio te bezoeken.', timestamp: new Date(Date.now() - 259200000).toISOString(), userName: 'Mike' },
      ],
      otherissues: [
        { text: 'Rowermonitor #4 geeft foutmelding. IT team is ingelicht.', timestamp: new Date(Date.now() - 86400000).toISOString(), userName: 'Demo Coach' },
      ],
    };

    const normalizedType = noteType.replace(/\s+/g, '_').toLowerCase();
    // Also try without underscores
    const simpleType = noteType.replace(/\s+/g, '').toLowerCase();

    return (notes[normalizedType] || notes[simpleType] || []).slice(0, limit);
  }

  // ─── Billables ──────────────────────────────────────────────

  async getBillablesConfirmed(_spreadsheetId, coachEmail = null) {
    const year = new Date().getFullYear();
    const entries = [];
    const types = ['CrossFit Class', 'Personal Training', 'Fundamentals', 'Open Gym'];

    for (let w = 1; w <= 12; w++) {
      types.forEach(type => {
        if (Math.random() > 0.3) {
          entries.push({
            week: w,
            year,
            coachEmail: 'demo@gymops.nl',
            eventType: type,
            eventCount: Math.floor(1 + Math.random() * 4),
            billableHours: parseFloat((1 + Math.random() * 2).toFixed(1)),
            isBillable: true,
            confirmedBy: 'admin@gymops.nl',
            confirmedAt: new Date().toISOString(),
          });
        }
      });
    }

    if (coachEmail) {
      return entries.filter(e => e.coachEmail === coachEmail.toLowerCase().trim());
    }
    return entries;
  }

  async getBillablesTargets(_spreadsheetId, coachEmail = null) {
    const targets = [
      { coachEmail: 'demo@gymops.nl', weeklyTarget: 32, effectiveFrom: '2026-01-01', createdBy: 'admin@gymops.nl', createdAt: '2026-01-01' },
    ];
    if (coachEmail) {
      return targets.filter(t => t.coachEmail === coachEmail.toLowerCase().trim());
    }
    return targets;
  }

  async getBillablesExtras(_spreadsheetId, coachEmail = null) {
    return [
      { week: 5, year: new Date().getFullYear(), coachEmail: 'demo@gymops.nl', extraHours: 2, note: 'Extra cleanup na event', createdBy: 'admin@gymops.nl', createdAt: '2026-02-01' },
    ];
  }

  async getBillablesStartBalance(_spreadsheetId, coachEmail = null) {
    return [
      { year: new Date().getFullYear(), coachEmail: 'demo@gymops.nl', startBalance: 0, note: 'Start saldo', createdBy: 'admin@gymops.nl', createdAt: '2026-01-01' },
    ];
  }

  async getBillablesCoaches() {
    return ['demo@gymops.nl', 'sarah@gymops.nl', 'mike@gymops.nl', 'lisa@gymops.nl'];
  }

  // ─── Maintenance ──────────────────────────────────────────

  async getMaintenanceTasks() {
    return [
      { id: 'mt1', description: 'Barbells controleren op slijtage', videoUrl: null, photoUrl: null, required: true, section: 'Equipment', explanation: 'Check de bearing, knurling en sleeves.', frequency: 'weekly', active: true },
      { id: 'mt2', description: 'Rowers kalibreren en schoonmaken', videoUrl: null, photoUrl: null, required: true, section: 'Cardio', explanation: 'Ketting oliën en monitor testen.', frequency: 'weekly', active: true },
      { id: 'mt3', description: 'Pull-up rig bolten controleren', videoUrl: null, photoUrl: null, required: true, section: 'Equipment', explanation: 'Alle verbindingen nakijken op vastheid.', frequency: 'monthly', active: true },
      { id: 'mt4', description: 'Vloer diep reinigen', videoUrl: null, photoUrl: null, required: true, section: 'Faciliteit', explanation: 'Gebruik de industriële reiniger.', frequency: 'weekly', active: true },
      { id: 'mt5', description: 'HVAC filters controleren', videoUrl: null, photoUrl: null, required: false, section: 'Faciliteit', explanation: 'Filters vervangen indien nodig.', frequency: 'monthly', active: true },
    ];
  }

  async getAllMaintenanceTasks() {
    return await this.getMaintenanceTasks();
  }

  async getMaintenanceKnowledge() {
    return [
      { section: 'Equipment', title: 'Barbell Onderhoud', content: 'Smeer de bearings maandelijks met 3-in-1 olie. Gebruik geen WD-40.', searchTerms: 'barbell onderhoud olie', order: 1 },
      { section: 'Equipment', title: 'Rower Ketting', content: 'Olie de ketting elke week met de meegeleverde ketting olie (CycleOps).', searchTerms: 'rower ketting olie', order: 2 },
      { section: 'Faciliteit', title: 'Nooduitgang Procedure', content: 'Bij brand: alarm activeren, leden verzamelen bij het verzamelpunt op de parkeerplaats.', searchTerms: 'nood brand evacuatie', order: 3 },
      { section: 'Faciliteit', title: 'Airco Bediening', content: 'Thermostaat zit bij de ingang. Zet op 20°C voor training, 18°C voor na sluitingstijd.', searchTerms: 'airco thermostaat temperatuur', order: 4 },
    ];
  }

  async getMaintenanceLastCompleted() {
    const result = {};
    this._maintenanceLogs.forEach(log => {
      if (log.completedTaskIds) {
        log.completedTaskIds.forEach(id => {
          if (!result[id] || log.timestamp > result[id]) {
            result[id] = log.timestamp;
          }
        });
      }
    });
    // Add some default last-completed dates
    if (!result['mt1']) result['mt1'] = new Date(Date.now() - 5 * 86400000).toISOString();
    if (!result['mt2']) result['mt2'] = new Date(Date.now() - 3 * 86400000).toISOString();
    return result;
  }

  async submitMaintenanceLog(_spreadsheetId, data) {
    this._maintenanceLogs.push({ ...data, timestamp: new Date().toISOString() });
    console.log('📝 [DEMO] Maintenance log submitted');
    return true;
  }
}

// Export singleton instance — same export name as original for easy swap
export const sheetsService = new DummyDataService();
