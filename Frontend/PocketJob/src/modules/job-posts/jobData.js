export const JOBS = [
  { id: 'barista', title: 'Weekend Barista', company: 'Northside Roasters', location: 'Downtown · 412 Alder St', wage: '$18.50/hr + tips', schedule: 'Sat & Sun · 7:00 AM – 1:00 PM', vacancies: 2, posted: '2 hours ago', description: 'Prepare espresso drinks, greet morning regulars, and keep the pastry case and brew bar organized. Training is provided on your first shift.', contact: 'hiring@northsideroasters.com', avatar: 'local_cafe', ownPost: true },
  { id: 'library', title: 'Library Desk Assistant', company: 'Westfield Public Library', location: 'Westfield · 180 Oak Ave', wage: '$17.00/hr', schedule: 'Mon, Wed, Fri · 4:00 PM – 8:00 PM', vacancies: 1, posted: '5 hours ago', description: 'Check books in and out, assist patrons with catalog searches, and reshelve returned media in the quiet reading rooms.', contact: 'jobs@westfieldlibrary.org', avatar: 'menu_book' },
  { id: 'bookstore', title: 'Campus Bookstore Associate', company: 'University Commons', location: 'University District · Student Union', wage: 'Negotiable', schedule: 'Tue & Thu · 11:00 AM – 4:00 PM', vacancies: 3, posted: '1 day ago', description: 'Help students find textbooks, restock stationery shelves, and operate the register during peak midday breaks.', contact: 'hiring@universitycommons.edu', avatar: 'storefront' },
  { id: 'events', title: 'Event Setup Crew', company: 'Zest Catering', location: 'Riverside · 22 Market Lane', wage: '$20.00/hr', schedule: 'Fri & Sat · Flexible shifts', vacancies: 4, posted: '1 day ago', description: 'Set up event furniture, welcome guests, and assist the service team with a smooth shift handoff.', contact: 'jobs@zestcatering.com', avatar: 'celebration' },
  { id: 'tutor', title: 'After-school Math Tutor', company: 'Bright Path Learning', location: 'North Campus · 8 Willow Rd', wage: '$22.00/hr', schedule: 'Mon–Thu · 3:30 PM – 6:30 PM', vacancies: 1, posted: '2 days ago', description: 'Support small groups of middle-school students with homework and foundational math activities.', contact: 'hello@brightpathlearning.org', avatar: 'school' },
]

export function getJobPost(jobId) {
  return JOBS.find((job) => job.id === jobId)
}
