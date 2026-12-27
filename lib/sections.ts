export type Row = Record<string, any>;
const base = ["title","subtitle","category","date_label","description","url","media","caption","sort_order","published"];
export const sections: Record<string,{name:string;fields:string[]}> = {
  profiles:{name:"Profile",fields:["full_name","headline","intro","about","email","photo_url","resume_url","closing"]},
  skills:{name:"Skills",fields:base},
  projects:{name:"Projects",fields:[...base.slice(0,6),"tech","status","github_url","docs_url","video_url",...base.slice(6)]},
  experiences:{name:"Experience",fields:base},
  education:{name:"Education",fields:base},
  certificates:{name:"Certificates",fields:base},
  research:{name:"Research",fields:base},
  achievements:{name:"Achievements",fields:base},
  social_links:{name:"Social links",fields:["title","url","sort_order","published"]},
  contact_messages:{name:"Messages",fields:["name","email","message"]},
};
export const label = (f:string) => ({title:"Title",subtitle:"Subtitle or organization",date_label:"Dates",url:"Link (live demo, credential, etc.)",media:"Files (first is the cover)",photo_url:"Profile photo",resume_url:"Resume (PDF)",sort_order:"Order (lowest first)"} as Row)[f] ?? f.replace(/_/g," ").replace(/^./,c=>c.toUpperCase());
