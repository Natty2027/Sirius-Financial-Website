// EDIT YOUR WORDS HERE, then run: npm run build
// `draft: true` shows a small "Draft" tag on the page. Change it to false once the text is final.

export const site = {
  name: 'Sirius Financial Solutions',
  intro: 'Financial software, designed and built by Nathan Johnson.',
  owned: 'Veteran-owned business',
  email: 'hello@yourdomain.com',
  location: 'Your city, State',
  contactDraft: true,
  disclosure: 'Information on this site is general and is not investment, tax, legal or accounting advice.',
};

export const services = {
  draft: true,
  items: [
    { name: 'Dashboards and reporting', text: 'See cash, spending and progress in one place, kept current from the systems you already use.' },
    { name: 'Process automation', text: 'Hand repetitive financial admin to software, with a check at each step.' },
    { name: 'Budgets and forecasts', text: 'Working models that let you test a decision before you make it.' },
    { name: 'Custom projects', text: 'Have something specific in mind? Describe the problem and we can shape the solution together.' },
  ],
};

// The pictures are 3D illustrations. To use a screenshot instead, put it in the public folder and change `image` and `alt`.
// Other optional extras for each project: role, result, link.
export const projects = [
  { image: 'project-web.webp', alt: 'A laptop showing React code', name: 'Full-stack web apps', kind: 'Web applications', text: 'Complete web applications, from the interface people use to the cloud services that run it.', tools: 'React, Tailwind CSS, AWS, GitHub' },
  { image: 'project-chat.webp', alt: 'Two walkie-talkies, one purple and one white', name: 'Real-time chat client', kind: 'Java application', text: 'A Java application for live conversation, with messages sent and received in real time.', tools: 'Java' },
  { image: 'project-tank.webp', alt: 'A purple model tank with a gold barrel', name: 'Tank Game', kind: 'Game development', text: 'A tank battle game built in Java.', tools: 'Java' },
  { image: 'project-arcade.webp', alt: 'A purple arcade cabinet with a space shooter on screen', name: 'Arcade space shooter', kind: 'Game development', text: 'A Galaga-inspired arcade game built in Java.', tools: 'Java' },
];

export const about = {
  draft: false,
  name: 'Nathan Johnson',
  title: 'veteran and founder of Sirius Financial Solutions',
  short: 'I’m a veteran, a computer science graduate and a Master of Business Administration student at San Francisco State University. I build web apps, Java software and games, and I care about making tools people can actually use.',
  photo: '', // put a picture in the public folder and write its name here, e.g. 'me.jpg'
  story: [
    'I’m a veteran and the owner of Sirius Financial Solutions, a veteran-owned business.',
    'I earned my computer science degree at San Francisco State University, and I’m now a Master of Business Administration student there. My path into software started with curiosity about how technology works, and that grew into a drive to design and build efficient applications that are easy to use.',
    'I’ve built Java applications, including a real-time chat client and two games, and full-stack web apps with React, Tailwind CSS and AWS. I use GitHub for version control and for working with others.',
    'My interests span software engineering, cloud computing and cybersecurity. What I care about most is building scalable systems and useful tools that make a lasting difference for people and communities.',
  ],
  values: [
    { name: 'Hands-on', text: 'I like taking on complex problems and turning ideas into practical, working solutions.' },
    { name: 'Detail-minded', text: 'I pay close attention to the small things, because they decide whether software is a pleasure to use.' },
    { name: 'Adaptable', text: 'I bring resilience and a strong work ethic to every challenge, including the unfamiliar ones.' },
  ],
};

export const faq = {
  draft: true,
  items: [
    ['How do I request a service?', 'Fill in the service request form with a short description of what you need. If you are not sure which service fits, choose “Not sure yet”.'],
    ['What happens after I send a request?', 'I read it and reply using the contact method you chose. If it looks like a fit, we talk through the details and agree on scope before any work starts.'],
    ['How much does it cost?', 'It depends on the size of the work. You will have a price to approve before anything begins.'],
    ['What should I include in my request?', 'What you are trying to do, what is getting in the way, and any date you are working toward. Please leave out account numbers, passwords and Social Security numbers.'],
    ['Do you give investment, tax or legal advice?', 'Information on this site is general and is not investment, tax, legal or accounting advice.'],
    ['What happens to the information I send?', 'It is stored privately so I can reply to you. The privacy page explains what each form collects.'],
    ['How do I leave a testimonial or comment?', 'If you have received a service from me, use the form on the Testimonials page. I check each one before it appears. Your email address is never shown.'],
  ],
};
