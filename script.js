const translations = {
  en: {
    navBio:"Biography",navProjects:"Projects",navPosts:"Journal",navGallery:"Gallery",navContact:"Contact",
    eyebrow:"OFFICIAL PERSONAL WEBSITE",heroLead:"Technology, communication and ideas in progress.",heroNote:"A personal space to present my background, projects and interests.",discover:"Explore my background",photoSoon:"Official portrait to be added",
    introLabel:"AN INTRODUCTION",introText:"I am Geraldo Abril Xavier Custódio. This website brings together information about my education, interests, initiatives and work.",
    section01:"01 / PROFILE",bioTitle:"Biography",bioLead:"A journey in progress, shaped by learning, curiosity and the desire to turn ideas into projects.",
    bioP1:"Geraldo Abril Xavier Custódio is an Angolan young person, born in 2007, associated with the city of Ndalatando, in Cuanza Norte Province.",
    bioP2:"He is currently in the 12th grade at Magistério Nº 1028 Comandante Benedito. His interests include technology, entrepreneurship, communication, project development, web design and linguistics.",
    bioP3:"This website documents his journey and presents initiatives he develops or takes part in. Content will be updated as new experiences and work are confirmed.",
    factBirth:"Year of birth",factCountry:"Country",factCity:"City",factClass:"Grade",
    section02:"02 / INITIATIVES",projectsTitle:"Projects",projectsIntro:"Digital, educational and communication initiatives that are part of this journey.",
    project1:"Digital presence and communication for a student association.",project2:"A content platform aiming to reach audiences in Angola, Africa and other markets.",project3:"An educational game designed to promote knowledge about IMNE.",
    typeDigital:"Digital project",typeMedia:"Communication",typeEducation:"Education",section03:"03 / NOTES AND UPDATES",postsTitle:"Journal",postsIntro:"Articles, updates and records published on this website.",noPosts:"There are no posts yet. Updates will appear here.",
    section04:"04 / VISUAL ARCHIVE",galleryTitle:"Gallery",galleryIntro:"Personal photographs and records of activities will be added to this section.",gallerySoon:"Gallery in preparation. Original photographs will be added.",
    section05:"05 / CONTACT",contactTitle:"Let's stay in touch.",contactText:"For professional enquiries, collaboration or project-related contact, use the address provided.",emailNote:"Temporary address. Replace it with an email account controlled by the owner before launch.",rights:"All rights reserved.",ownerArea:"Owner area"
  }
};
let language = "pt";
const switcher = document.getElementById("languageSwitch");
switcher.addEventListener("click",()=>{
  language = language === "pt" ? "en" : "pt";
  document.documentElement.lang = language;
  switcher.textContent = language === "pt" ? "EN" : "PT";
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const key=el.dataset.i18n;
    if(language==="en" && translations.en[key]) el.textContent=translations.en[key];
    else if(language==="pt") el.textContent=el.dataset.pt || el.textContent;
  });
});
document.querySelectorAll("[data-i18n]").forEach(el=>el.dataset.pt=el.textContent);
document.getElementById("year").textContent = new Date().getFullYear();
const menuToggle=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");
menuToggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}));
fetch("data/content.json").then(r=>r.ok?r.json():null).then(data=>{
  if(!data || !Array.isArray(data.posts) || !data.posts.length) return;
  const container=document.getElementById("postsList");container.innerHTML="";
  data.posts.filter(p=>p.published).forEach(p=>{
    const article=document.createElement("article");article.className="post-card";
    const date=document.createElement("span");date.className="post-date";date.textContent=p.date||"";
    const title=document.createElement("h3");title.textContent=p.title||"";
    const body=document.createElement("p");body.textContent=p.excerpt||"";
    article.append(date,title,body);container.append(article);
  });
}).catch(()=>{});
