import { screens } from './screens'
export interface AppTemplate {slug:string;name:string;description:string;screens:string[];tabs:string[]}
export const templates:AppTemplate[]=[
 {slug:'finance',name:'Balance',description:'A personal finance starter with overview, payment methods, and preferences.',screens:['finance-dashboard','payment-methods','settings'],tabs:['Overview','Payments','Settings']},
 {slug:'fitness',name:'Stride',description:'A daily fitness companion with progress, scheduling, and a personal profile.',screens:['fitness-dashboard','calendar-schedule','profile'],tabs:['Today','Schedule','Profile']},
 {slug:'food-delivery',name:'Gather',description:'A food discovery flow from restaurants to a cart and order tracking.',screens:['food-home','shopping-cart','order-tracking'],tabs:['Discover','Cart','Orders']},
 {slug:'e-commerce',name:'Everyday',description:'A small shop with product discovery, detail, cart, and checkout screens.',screens:['commerce-home','product-detail','shopping-cart','checkout'],tabs:['Shop','Product','Cart','Checkout']},
 {slug:'social',name:'Circle',description:'A social starter with conversations, a creative profile, and notifications.',screens:['chat-list','profile','notifications'],tabs:['Feed','Profile','Updates']},
 {slug:'travel',name:'Elsewhere',description:'A travel discovery companion with galleries and a local place picker.',screens:['travel-feed','gallery-grid','location-picker'],tabs:['Explore','Saved','Places']},
 {slug:'chat',name:'Thread',description:'A messaging starter with a working conversation composer and local settings.',screens:['chat-list','chat-conversation','settings'],tabs:['Messages','Conversation','Settings']},
 {slug:'habit-tracker',name:'Little by Little',description:'Build a gentle daily rhythm with onboarding, progress, and a schedule.',screens:['intro-carousel','fitness-dashboard','calendar-schedule'],tabs:['Welcome','Today','Schedule']},
]
export function templateScreens(template:AppTemplate){return template.screens.map(slug=>screens.find(screen=>screen.slug===slug)!)}
