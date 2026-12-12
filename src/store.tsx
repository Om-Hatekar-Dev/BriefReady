import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Client = { id: string; name: string; company: string; email: string; status: 'Active' | 'Awaiting response' }
export type Task = { id: string; title: string; done: boolean }
export type Milestone = { id: string; title: string; due: string; done: boolean }
export type ProjectStatus = 'Planning' | 'Awaiting Client Response' | 'In Progress' | 'Review' | 'Completed' | 'On Hold'
export type Project = { id: string; name: string; clientId: string; clientName: string; status: ProjectStatus; deadline: string; accent: string; tasks: Task[]; milestones: Milestone[] }
export type Question = { id: string; text: string; priority: 'High' | 'Medium' | 'Low'; status: 'Open' | 'Answered'; answer: string }
export type Clarification = { id: string; projectId: string; projectName: string; clientId: string; clientName: string; message: string; questions: Question[]; sent: boolean }
export type Brief = { id: string; projectId: string; overview: string; objectives: string; requirements: string[]; deliverables: string; technical: string; responsibilities: string; deadline: string; budget: string; status: 'Draft' | 'Awaiting Approval' | 'Confirmed'; history: { id: string; text: string; date: string }[] }
export type Decision = { id: string; projectId: string; projectName: string; request: string; original: string; type: 'New Feature' | 'Deadline Change' | 'Requirement Modification' | 'Conflicting Instruction' | 'No Scope Change'; impact: string; status: 'Under Review' | 'Accepted' | 'Rejected' | 'Clarification Requested'; date: string }
export type Notification = { id: string; text: string; type: 'info' | 'success' | 'warning'; read: boolean; date: string }

type Store = {
  clients: Client[]; setClients: (v: Client[]) => void
  projects: Project[]; setProjects: (v: Project[]) => void
  clarifications: Clarification[]; setClarifications: (v: Clarification[]) => void
  briefs: Brief[]; setBriefs: (v: Brief[]) => void
  decisions: Decision[]; setDecisions: (v: Decision[]) => void
  notifications: Notification[]; setNotifications: (v: Notification[]) => void
  addNotification: (text: string, type?: Notification['type']) => void
}

const seedClients: Client[] = [
  { id:'c1', name:'Sarah Johnson', company:'Maison & Co.', email:'sarah@maisonco.com', status:'Active' },
  { id:'c2', name:'Alex Morgan', company:'Alex Morgan Studio', email:'alex@amdesign.co', status:'Awaiting response' },
  { id:'c3', name:'Daniel Wilson', company:'Northstar Operations', email:'daniel@northstar.io', status:'Active' },
]
const seedProjects: Project[] = [
  { id:'p1', name:'E-commerce Website', clientId:'c1', clientName:'Sarah Johnson', status:'In Progress', deadline:'2026-12-22', accent:'#6c5ce7', tasks:[{id:'t1',title:'Brand direction review',done:true},{id:'t2',title:'Build storefront pages',done:true},{id:'t3',title:'Connect Stripe checkout',done:false},{id:'t4',title:'Catalog setup',done:false}], milestones:[{id:'m1',title:'Design approved',due:'2026-12-10',done:true},{id:'m2',title:'Development review',due:'2026-12-22',done:false}] },
  { id:'p2', name:'Designer Portfolio', clientId:'c2', clientName:'Alex Morgan', status:'Awaiting Client Response', deadline:'2027-01-18', accent:'#2789ed', tasks:[{id:'t5',title:'Content structure',done:true},{id:'t6',title:'Case study pages',done:false}], milestones:[{id:'m3',title:'Content delivered',due:'2027-01-05',done:false}] },
  { id:'p3', name:'Business Management System', clientId:'c3', clientName:'Daniel Wilson', status:'Planning', deadline:'2027-02-12', accent:'#13a8a0', tasks:[{id:'t7',title:'Requirements workshop',done:true},{id:'t8',title:'Workflow mapping',done:false}], milestones:[{id:'m4',title:'Discovery complete',due:'2026-12-18',done:false}] },
]
const seedClarifications: Clarification[] = [{
  id:'q1', projectId:'p1', projectName:'E-commerce Website', clientId:'c1', clientName:'Sarah Johnson',
  message:'Before we begin detailed design, please confirm the remaining project details.',
  sent:true,
  questions:[
    {id:'qq1',text:'How many pages should the website contain?',priority:'High',status:'Answered',answer:'Five pages: home, shop, product, about, and contact.'},
    {id:'qq2',text:'Do you require customer authentication?',priority:'High',status:'Answered',answer:'Yes, customers should be able to create accounts.'},
    {id:'qq3',text:'What is your expected project delivery date?',priority:'Medium',status:'Open',answer:''},
    {id:'qq4',text:'Who will provide the website content?',priority:'Medium',status:'Answered',answer:'We will provide product photos and descriptions.'},
  ]
}]
const seedBriefs: Brief[] = [{
  id:'b1', projectId:'p1', overview:'A premium e-commerce website for Maison & Co., a handmade jewelry brand.',
  objectives:'Create an easy-to-use storefront that reflects the brand and supports online purchasing.',
  requirements:['Home page','Shop page','Product detail pages','About page','Customer accounts','Wishlist','Reviews','Stripe checkout'],
  deliverables:'Designed and developed website, initial catalog setup, and launch handoff.',
  technical:'Responsive web experience, Stripe payments, and shipping calculator integration.',
  responsibilities:'The client provides product photos and descriptions. The developer handles setup and initial catalog configuration.',
  deadline:'Before the holiday season (exact date pending)', budget:'Not supplied', status:'Draft',
  history:[{id:'h1',text:'Brief created from the client request.',date:'Dec 8, 2026'},{id:'h2',text:'Two clarifications received from Sarah Johnson.',date:'Dec 9, 2026'}]
}]
const seedNotifications: Notification[] = [
  {id:'n1',text:'Sarah Johnson submitted clarification answers.',type:'success',read:false,date:'42m ago'},
  {id:'n2',text:'Potential scope change detected for Business Management System.',type:'warning',read:false,date:'5h ago'},
]

const StoreContext = createContext<Store | null>(null)
function usePersisted<T>(key: string, seed: T) {
  const [value,setValue] = useState<T>(()=>{try{const s=localStorage.getItem(key);return s?JSON.parse(s):seed}catch{return seed}})
  useEffect(()=>{localStorage.setItem(key,JSON.stringify(value))},[key,value])
  return [value,setValue] as const
}
export function StoreProvider({children}:{children:ReactNode}) {
  const [clients,setClients]=usePersisted('cf-clients',seedClients)
  const [projects,setProjects]=usePersisted('cf-projects',seedProjects)
  const [clarifications,setClarifications]=usePersisted('cf-clarifications',seedClarifications)
  const [briefs,setBriefs]=usePersisted('cf-briefs',seedBriefs)
  const [decisions,setDecisions]=usePersisted<Decision[]>('cf-decisions',[])
  const [notifications,setNotifications]=usePersisted('cf-notifications',seedNotifications)
  const addNotification=(text:string,type:Notification['type']='info')=>setNotifications([{id:crypto.randomUUID(),text,type,read:false,date:'Just now'},...notifications])
  return <StoreContext.Provider value={{clients,setClients,projects,setProjects,clarifications,setClarifications,briefs,setBriefs,decisions,setDecisions,notifications,setNotifications,addNotification}}>{children}</StoreContext.Provider>
}
export function useStore(){const v=useContext(StoreContext);if(!v)throw new Error('Store unavailable');return v}
