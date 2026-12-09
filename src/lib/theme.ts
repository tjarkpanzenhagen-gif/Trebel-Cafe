import { EINTOPF_FROM, EINTOPF_UNTIL } from "@/lib/eintopf";

// Last day of the Christmas greeting. The café reopens on 2027-01-07 (see closurePeriods).
export const FESTIVE_UNTIL = "2027-01-06";

// Runs before first paint (inline in <head>) so the page never flashes the wrong palette.
// ?theme=winter|herbst pins a preview for this browser tab session, ?theme=auto clears it.
// data-festive marks the Christmas greeting window; a pinned winter preview always shows it.
export const THEME_INIT_SCRIPT = `(function(){var d=document.documentElement,t=null,p=false,q=null,n=new Date(),k=n.getFullYear()+"-"+("0"+(n.getMonth()+1)).slice(-2)+"-"+("0"+n.getDate()).slice(-2);try{q=new URLSearchParams(location.search).get("theme")}catch(e){}if(q==="winter"||q==="herbst")t=q;try{var s=window.sessionStorage;if(q==="winter"||q==="herbst")s.setItem("trebel-theme",q);else if(q==="auto")s.removeItem("trebel-theme");else t=s.getItem("trebel-theme")}catch(e){}if(t==="winter"||t==="herbst"){p=true}else{t=k>="${EINTOPF_FROM}"&&k<="${EINTOPF_UNTIL}"?"winter":"herbst"}try{if(window.localStorage.getItem("trebel-motion")==="off")d.setAttribute("data-motion","off")}catch(e){}d.setAttribute("data-theme",t);if(t==="winter"&&(p||k<="${FESTIVE_UNTIL}"))d.setAttribute("data-festive","")})();`;
