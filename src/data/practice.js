/**
 * HomeSpinePhysio — Centralised Practice Configuration
 * Personalised with Mr Poorna P Veerappa's exact clinical details.
 */
export const PRACTICE = {
  brandName: 'HomeSpinePhysio',
  legalEntity: 'Lancashire MSK & Spine Solutions Limited',
  companyNumber: '15696991',
  registeredAddress: '20 Mannin Way, Lancaster Business Park, Caton Road, Lancaster, United Kingdom, LA1 3SW',
  tagline: 'Specialist spinal physiotherapy at home · Lancashire & South Cumbria',
  consultantName: 'Mr Poorna P Veerappa, MSc, BSc, MCSP',
  consultantShortName: 'Mr Poorna P Veerappa',
  consultantTitle: 'Consultant Physiotherapist in Spinal Orthopaedics',
  qualifications:
    'BSc Physiotherapy (1997) · MPT (MSc Physiotherapy in Neurosciences, 2002) · Trained in Spinal Radiology · Non-Surgical Spinal Lead (Large Teaching Hospital & Major Trauma Centre)',
  personalQuote:
    '“I feel I have now acquired the skills and expertise to understand low back pain, and that I can genuinely do good for my patients and my local community by raising the profile of spinal health.”',

  // Professional Registrations
  hcpcNumber: 'PH67830',
  hcpcVerifyUrl: 'https://www.hcpc-uk.org/check-the-register/',
  cspNumber: '073151',
  cspUrl: 'https://www.csp.org.uk/',
  icoNumber: 'ZB579500',
  insuranceSummary: '£7.5m Medical Professional Liability (£10m aggregate) · £10m Public Liability (CSP / James Hallam, 1 Jul 2026 – 30 Jun 2027)',
  sbprUrl: 'https://www.sbpr.info/',

  // Contact Details
  phoneDisplay: '07846 232699',
  phoneHref: 'tel:+447846232699',
  whatsappHref: 'https://wa.me/447846232699',
  email: 'hello@homespinephysio.com',
  hours: 'Home visits by appointment across Lancashire & South Cumbria',

  // Exact Three-Sentence Business Explanation
  threeSentenceIntro: [
    'HomeSpinePhysio brings consultant-level spinal physiotherapy to your door across Lancashire and South Cumbria.',
    'Mr Poorna P Veerappa, non-surgical spinal lead at a large NHS teaching hospital, has specialised in spinal orthopaedics since 2010, treating sciatica, lumbar disc prolapse and low back pain.',
    'If physiotherapy alone is not enough, he arranges scans, explains the results and refers you on for injection or surgical opinion.',
  ],

  // Exact Fees
  fees: [
    {
      code: '01 · INITIAL CONSULTATION',
      title: 'Initial Home Spinal Assessment',
      duration: '60 minutes · In the privacy of your home',
      price: '£125',
      description:
        'An unhurried 60-minute consultation with Mr Poorna P Veerappa in the comfort of your own home, with travel included across our covered areas.',
      includes: [
        'Comprehensive clinical history and spinal examination',
        'Neurological assessment where clinically appropriate',
        'A clear diagnosis explained in plain, reassuring language',
        'A bespoke treatment plan and tailored home exercise programme',
      ],
    },
    {
      code: '02 · FOLLOW-UP CARE',
      title: 'Follow-Up Home Treatment',
      duration: '30 minutes · At your home',
      price: '£110',
      description:
        'Focused follow-up visits in your home to guide your recovery, refine your exercise programme, and monitor your progress with care.',
      includes: [
        'Gentle, targeted hands-on treatment where appropriate',
        'A progressively adapted home exercise programme',
        'Ongoing review of your recovery and personal goals',
        'Itemised receipts and clinical summaries for insurers on request',
      ],
    },
    {
      code: '03 · MEDICO-LEGAL & OCCUPATIONAL HEALTH',
      title: 'Medico-Legal & Occupational Health',
      duration: 'Agreed by individual quotation',
      price: 'By quotation',
      description:
        'Independent expert witness spinal reports, solicitor and counsel case conferences, and specialist spinal occupational health assessments.',
      includes: [
        'Independent medico-legal spinal reports',
        'Attendance at solicitor and barrister case conferences',
        'Specialist spinal occupational health assessments',
        'Fee and timescale confirmed in writing prior to instruction',
      ],
    },
  ],

  // Coverage Areas (Lancashire & South Cumbria)
  areas: [
    {
      name: 'Preston',
      postcodes: 'PR1 – PR5',
      notes: 'Fulwood, Penwortham, Ashton-on-Ribble, Ribbleton, Longton & surrounding villages.',
    },
    {
      name: 'Lancaster',
      postcodes: 'LA1 – LA2',
      notes: 'Bowerham, Scotforth, Galgate, Halton, Caton & surrounding villages.',
    },
    {
      name: 'Chorley',
      postcodes: 'PR6 – PR7',
      notes: 'Chorley, Euxton, Buckshaw Village, Eccleston, Clayton-le-Woods & surrounding areas.',
    },
    {
      name: 'Blackpool',
      postcodes: 'FY1 – FY5',
      notes: 'Bispham, South Shore, Layton, Marton, Thornton-Cleveleys & surrounding areas.',
    },
    {
      name: 'Morecambe',
      postcodes: 'LA3 – LA4',
      notes: 'Heysham, Bare, Torrisholme, Bolton-le-Sands, Carnforth & surrounding areas.',
    },
    {
      name: 'Kendal',
      postcodes: 'LA8 – LA9',
      notes: 'Oxenholme, Burneside, Staveley, Natland, Milnthorpe & South Cumbria.',
    },
    {
      name: 'Kirkham',
      postcodes: 'PR4',
      notes: 'Wesham, Freckleton, Warton, Wrea Green, Elswick & the Fylde.',
    },
  ],

  // Academic & Research Contributions (authentic — no fabricated citations)
  researchHighlights: [
    {
      year: 'SBPR',
      journal: 'Society for Back Pain Research',
      title: 'Executive Member — Society for Back Pain Research (SBPR)',
      takeaway:
        'Active executive member of the UK’s multidisciplinary society dedicated to advancing clinical and scientific research into spinal pain.',
      url: 'https://www.sbpr.info/',
      linkLabel: 'Visit SBPR',
    },
    {
      year: 'EDUCATION',
      journal: 'NHS Clinical Teaching & Emergency Spine Care',
      title: 'Clinical Learning Packages on Cauda Equina Syndrome & Osteoporotic Spinal Fractures',
      takeaway:
        'Developed specialist learning packages and teaches students and junior clinicians on spinal fractures, dislocations, cauda equina syndrome, and spinal emergencies.',
      url: './index.html#red-flags',
      linkLabel: 'View Red Flags Guide',
    },
    {
      year: 'PUBLICATIONS',
      journal: 'Peer-Reviewed Spinal Research',
      title: 'Full Spinal Research Bibliography (Available on Request)',
      takeaway:
        'Mr Poorna P Veerappa’s complete list of peer-reviewed spinal research publications and direct paper links will be published here shortly. Contact us directly for an academic & medico-legal CV.',
      url: './contact.html',
      linkLabel: 'Request Academic CV',
    },
  ],

  // Exact 9 Trusted Spine Websites from HomeSpinePhysio
  trustedLinks: [
    {
      name: 'NHS — Back Pain',
      category: 'National Health Service',
      description: 'Causes, self-care and when to get help.',
      url: 'https://www.nhs.uk/conditions/back-pain/',
    },
    {
      name: 'NHS — Sciatica',
      category: 'National Health Service',
      description: 'Symptoms, easing the pain yourself and treatment options.',
      url: 'https://www.nhs.uk/conditions/sciatica/',
    },
    {
      name: 'NHS 111 Wales — Slipped Disc',
      category: 'Patient Guide',
      description: 'A plain-language guide to prolapsed (herniated) discs.',
      url: 'https://111.wales.nhs.uk/encyclopaedia/s/article/slippeddisc',
    },
    {
      name: 'East Lancashire Hospitals NHS Trust — Cauda Equina Syndrome',
      category: 'Local NHS Emergency Guide',
      description: 'Local NHS guidance on the spinal emergency warning signs to know about.',
      url: 'https://elht.nhs.uk/services/integrated-msk-pain-and-rheumatology-service/patient-information/spinal-pain/cauda-equina-syndrome',
    },
    {
      name: 'NICE — Low Back Pain & Sciatica in Over 16s (NG59)',
      category: 'National Clinical Guideline',
      description: 'The national guideline on assessment and treatment.',
      url: 'https://www.nice.org.uk/guidance/ng59',
    },
    {
      name: 'CSP — 10 Things You Need to Know About Your Back',
      category: 'Chartered Society of Physiotherapy',
      description: 'Evidence-based myth-busting from the physiotherapy professional body.',
      url: 'https://www.csp.org.uk/publications/10-things-you-need-know-about-your-back',
    },
    {
      name: 'CSP — Managing Your Back Pain at Home',
      category: 'Chartered Society of Physiotherapy',
      description: 'Exercises and self-management resources.',
      url: 'https://www.csp.org.uk/conditions/managing-pain-home/managing-your-back-pain',
    },
    {
      name: 'Versus Arthritis — Back Pain',
      category: 'UK Charity Resource',
      description: 'Information and exercises from the UK arthritis charity.',
      url: 'https://versusarthritis.org/about-arthritis/conditions/back-pain/',
    },
    {
      name: 'HCPC — Check the Register',
      category: 'Statutory Regulator',
      description: 'Confirm any physiotherapist is registered (Mr Poorna P Veerappa: PH67830).',
      url: 'https://www.hcpc-uk.org/check-the-register/',
    },
  ],
};
