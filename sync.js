import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,runTransaction,deleteDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app=initializeApp({apiKey:"AIzaSyAnT2bpJUSqDOayXpM5Hf_zqEClnOIJ0A4",authDomain:"banded30.firebaseapp.com",projectId:"banded30",storageBucket:"banded30.firebasestorage.app",messagingSenderId:"678592746706",appId:"1:678592746706:web:70e2a56e0c34edfcbd090b"});
const auth=getAuth(app),db=getFirestore(app),q=id=>document.getElementById(id);
let user=null,timer=null;
const status=m=>q("astat").textContent=m;
const skip=()=>{q("welcome").hidden=true;localStorage.setItem("b30skip","1")};

function merge(a,b){
  const wiped=Math.max(a.wiped||0,b.wiped||0),log={},w=new Map();
  for(const src of [a,b])for(const [d,v] of Object.entries(src.log||{})){
    const m=v.m||v.ts||v.last||1;
    if(wiped&&m<=wiped)continue;
    if(!log[d]||m>(log[d].m||log[d].ts||log[d].last||1))log[d]=v;
  }
  for(const x of [...(a.w||[]),...(b.w||[])])if(x.t>wiped)w.set(x.t,x);
  return{log,w:[...w.values()].sort((x,y)=>x.t-y.t),wiped};
}

async function sync(){
  if(!user)return;
  const uid=user.uid,ref=doc(db,"users",uid);
  status("Syncing…");
  try{
    const out=await runTransaction(db,async t=>{
      const snap=await t.get(ref);
      const local=S.owner&&S.owner!==uid?{log:{},w:[]}:S;
      const m=merge(snap.exists()?JSON.parse(snap.data().data):{log:{},w:[]},local);
      t.set(ref,{data:JSON.stringify(m),updated:Date.now()});
      return m;
    });
    if(user?.uid!==uid)return;
    const mine=S.owner&&S.owner!==uid?{log:{},w:[]}:S;
    S={...merge(out,mine),owner:uid};
    localStorage.setItem("banded30",JSON.stringify(S));
    if(document.activeElement?.tagName!=="TEXTAREA"&&document.activeElement?.tagName!=="INPUT")render();
    status("Synced");
  }catch(e){status("Not synced. Your data is safe on this phone.");console.warn(e)}
}
const later=()=>{clearTimeout(timer);timer=setTimeout(sync,1500)};
window.onSave=later;
addEventListener("online",sync);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});

const fail=e=>q("wstat").textContent=status({
  "auth/invalid-credential":"Wrong email or password.",
  "auth/email-already-in-use":"That email already has an account. Tap Sign in.",
  "auth/weak-password":"Use at least 6 characters for the password.",
  "auth/invalid-email":"Enter a valid email address.",
  "auth/popup-blocked":"Allow pop-ups for this site, then try again.",
  "auth/unauthorized-domain":"Add this site to Authorized domains in Firebase.",
  "auth/requires-recent-login":"Sign out, sign in again, then delete."
}[e.code]||"Couldn’t complete that. "+(e.code||""));
const creds=()=>[q("aemail").value.trim(),q("apass").value];
q("wskip").onclick=skip;
q("wmail").onclick=()=>{skip();document.querySelector('nav [data-v="more"]').click();q("aemail").focus()};
q("wgoogle").onclick=()=>q("agoogle").click();
q("agoogle").onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(fail);
q("ain").onclick=()=>signInWithEmailAndPassword(auth,...creds()).catch(fail);
q("anew").onclick=()=>createUserWithEmailAndPassword(auth,...creds()).catch(fail);
q("areset").onclick=()=>sendPasswordResetEmail(auth,creds()[0]).then(()=>status("If that email has an account, a reset link is on its way.")).catch(fail);
const clearLocal=()=>{S={log:{},w:[]};localStorage.removeItem("banded30");render()};
q("aout").onclick=async()=>{await sync();if(q("astat").textContent!=="Synced")return;await signOut(auth);clearLocal();status("Signed out")};
let sure=false;
q("adel").onclick=async()=>{
  if(!sure){sure=true;q("adel").textContent="Tap again to delete for good";return}
  sure=false;q("adel").textContent="Delete my account";
  try{
    if(Date.now()-Date.parse(user.metadata.lastSignInTime)>240000)throw{code:"auth/requires-recent-login"};
    clearTimeout(timer);await deleteDoc(doc(db,"users",user.uid));await deleteUser(user);clearLocal();status("Account and cloud data deleted");
  }catch(e){fail(e)}
};
onAuthStateChanged(auth,u=>{
  user=u;q("welcome").hidden=!!u||!!localStorage.getItem("b30skip");q("aoff").hidden=!!u;q("aon").hidden=!u;
  q("awho").textContent=u?"Signed in as "+u.email:"";
  if(u)sync();else status("");
});
