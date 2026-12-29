/** Published-site guidance only. No generated claims or external message delivery. */
export function createSiteGuide() {
 let topic='';
 const link=(label,url)=>({label,url});
 const pages={photo:link('Photography details','/service/photography/'),web:link('Website services','/services/'),fitness:link('Explore fitness','/fitness/'),bus:link('DX Transit','/app/transit/'),contact:link('Contact D’André','/contact/'),quote:link('Pricing calculator','/pricing-calculator/')};
 const prompts={photo:['What does photography include?','How much with video and 24-hour delivery?','How do I book a shoot?'],web:['Which website service suits me?','I need a one-off fix','What should I include in my brief?'],fitness:['Tell me about gym reviews','Can I compare gyms?','How do I ask about coaching?'],bus:['How do I find a route?','Can I save routes?','Where are the bus stories?']};
 return question=>{
  const q=question.toLowerCase().replace(/[’']/g,'').replace(/\s+/g,' ').trim();
  const result=(text,links=[],suggestions=prompts[topic]||['Website services','Photography prices','How do I contact you?'])=>({text,links,suggestions});
  if(/^(hi|hello|hey|good (morning|afternoon|evening))[!. ]*$/.test(q))return result('Hello! I can help you choose a service, explain photography options, or find the fitness and bus pages. What are you working on?');
  if(/^(thanks|thank you|cheers)[!. ]*$/.test(q))return result('You’re welcome. Is there anything else you’d like to explore?');
  if(/forget|start (again|over)|reset conversation/.test(q)){topic='';return result('Let’s start fresh. Are you looking for website help, photography, fitness or bus projects?');}
  if(/real (ai|person)|are you (ai|human)|how do you work/.test(q))return result('I’m a site guide using published information and conversation context, without a live AI connection. I can explain the listed services and point you to the right page; D’André answers personal enquiries through the contact form.',[pages.contact]);
  const detected=[];
  if(/\b(photo\w*|camera|shoot|videography|video)\b/.test(q))detected.push('photo');
  if(/\b(website\w*|wordpress|design|development|developer|retainer|fix\w*|broken|bug\w*|maintenance)\b/.test(q))detected.push('web');
  if(/\b(fitness|gym\w*|coaching|coach|training|n118)\b/.test(q))detected.push('fitness');
  if(/\b(bus\w*|transit|route\w*|arrivals|journey|journeys)\b/.test(q))detected.push('bus');
  if(detected.length>1){topic='';return result('You’re asking about '+detected.map(t=>({photo:'photography',web:'website services',fitness:'fitness',bus:'bus projects'})[t]).join(' and ')+'. I can help with each. Which would you like to explore first?',detected.map(t=>pages[t]),detected.map(t=>({photo:'Photography prices',web:'Which website service suits me?',fitness:'Tell me about gym reviews',bus:'Tell me about DX Transit'})[t]));}
  if(detected.length)topic=detected[0];
  if(/availability|available|free (on|next)|tomorrow|next (week|month)|guarantee/.test(q))return result('I can’t check D’André’s diary or confirm a booking here. Send your preferred dates and requirements through the contact form so he can confirm availability.',[pages.contact]);
  if(/\b(email|contact|call|book|booking|hire)\b/.test(q))return result(topic==='photo'?'To arrange a shoot, share the location, preferred date, photography type, delivery speed and whether you want 4K/60 fps iPhone video. D’André will confirm scope and availability.':'Email hello@dxndre.co.uk or use the contact form. You can also book a 30-minute call from that page. Include your goals and any useful links.',[pages.contact]);
  if(topic==='photo'){
   const express=/24|express|sooner|fast|urgent/.test(q),video=/video|film/.test(q);
   if(/price|cost|much|total|budget|£|delivery|turnaround|hours|how long|express/.test(q)){
    if(express&&video)return result('The listed total is £65: £40 photography + £15 optional iPhone 4K/60 fps video + £10 for 24-hour delivery. These are original, unedited files; confirm the brief and scope before booking.',[pages.photo]);
    if(express)return result('24-hour delivery adds £10 to the £40 photography rate: £50 total. Standard delivery is within 48 hours. Optional 4K/60 fps iPhone video adds another £15.',[pages.photo]);
    if(video)return result('Photography with optional iPhone 4K/60 fps video is £55 (£40 + £15), with standard 48-hour delivery. Adding 24-hour delivery brings the total to £65.',[pages.photo]);
    return result('Photography starts at £40 with original, unedited files delivered within 48 hours. Optional iPhone 4K/60 fps video adds £15; 24-hour delivery adds £10. The brief and scope are confirmed before booking.',[pages.photo]);
   }
   if(/edit|retouch|raw|format|include|equipment|camera|resolution/.test(q))return result('The service supplies original, unedited files. Retouching, colour grading and video editing are not included. Photography uses a DSLR and phone camera; optional video uses an iPhone at 4K/60 fps. File formats and the scope of the shoot are confirmed with your brief.',[pages.photo]);
   return result('Photography covers people, places and brands, with original files and a straightforward brief. Are you interested in the price, delivery options, or arranging a shoot?', [pages.photo]);
  }
  if(topic==='web'){
   if(/brief|need from|prepare|start|process/.test(q))return result('Start with your goals, your current website URL (if you have one), the pages or features you need, examples you like, and your budget and preferred timing. The calculator can help outline the project; D’André confirms the scope and quote personally.',[pages.quote,pages.contact]);
   if(/price|cost|much|budget|quote|how long|deadline|timeline/.test(q))return result('Website pricing and timing depend on the brief. Use the calculator to outline the scope, then discuss your requirements for a confirmed quote and schedule. I can’t promise a price or completion date here.',[pages.quote,pages.contact]);
   if(/one.off|one.time|fix|broken|bug|issue/.test(q))return result('One-Time Fixes is the focused option for a specific issue on an existing website. Share the URL, what you expected, what happens instead, and any error messages. Avoid sending passwords in this chat.',[link('One-Time Fixes','/service/one-time-fixes/'),pages.contact]);
   if(/ongoing|retainer|maintain|maintenance|support/.test(q))return result('The retainer service is for ongoing website support and continuous improvements. For one isolated problem, One-Time Fixes may be a closer fit. D’André can confirm what support your site needs.',[link('Ongoing support','/service/retainer/'),link('One-Time Fixes','/service/one-time-fixes/')]);
   return result('For a project from idea through launch, explore Comprehensive Design & Development. For a narrower brief, choose Design, WordPress Development or Custom Web Development. One-Time Fixes covers focused issues; a retainer covers ongoing support. Are you building something new or improving an existing site?', [pages.web,link('Comprehensive service','/service/comprehensive/')],['I need a new website','I need a one-off fix','I need ongoing support']);
  }
  if(topic==='fitness')return result(/coach/.test(q)?'N118 Fitness covers D’André’s coaching work. Explore the current details on the website and contact him to discuss your goals; I can’t confirm coaching availability or a personalised plan here.':'The fitness pages contain first-hand gym reviews and the Gym League. Use the published scores to compare gyms, then open an individual review for its details.',[pages.fitness]);
  if(topic==='bus')return result(/stor|diary|photo/.test(q)?'The bus pages contain journey notes, route photographs and personal stories. DX Transit is the route-focused app; the main buses page is a good starting point for the diary.':/sav|collection/.test(q)?'DX Transit supports saved routes and collections. Open the app and use its saved or collection controls for the route you want.':/find|search|arrival|live/.test(q)?'Open DX Transit and search for a route, then choose it to see its dashboard and connected arrival predictions. I can’t retrieve live arrivals inside this chat.':'DX Transit brings together route search, route dashboards and saved collections. The main bus pages also contain photographs and journey stories.',[pages.bus,link('Bus stories and photographs','/buses/')]);
  if(/who|about you|where|based|location/.test(q))return result('D’André Phillips is a London-based creative technologist and WordPress developer, with interests in photography, gym culture and London buses.',[link('About D’André','/about/')]);
  if(/service|help|offer|what do you do/.test(q))return result('D’André offers website design and development, focused fixes, ongoing support and photography. The site also includes fitness reviews and bus projects. Which area do you need help with?',[pages.web,pages.photo]);
  if(/price|cost|much|delivery|include|it|that|this/.test(q))return result('Which service do you mean—website work or photography? I can explain the listed photography options or help you scope a website enquiry.',[],['Photography prices','Website pricing']);
  return result('I don’t have a reliable published answer to that. Could you tell me whether it concerns website work, photography, fitness or buses? For something personal or outside those topics, D’André can answer through the contact form.',[pages.contact]);
 };
}
