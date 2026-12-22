let currentMode = "coach";
const modeInfo = {
 coach:["YOUR PERSONAL STUDY SPACE","What would you like to master?","Add your notes and let’s make learning simpler.","Generate study help"],
 plan:["YOUR REVISION PLANNER","Make a plan that works for you.","Turn your notes into a few clear revision steps.","Create my study plan"],
 quiz:["CHECK YOUR UNDERSTANDING","Ready to test yourself?","Create a quick quiz from the material you provide.","Generate my quiz"],
 cards:["QUICK RECALL","Remember the important ideas.","Turn key terms from your notes into flashcards.","Create flashcards"]
};
document.querySelectorAll(".mode").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".mode").forEach(x=>x.classList.remove("active"));btn.classList.add("active");currentMode=btn.dataset.mode;
 const info=modeInfo[currentMode];document.getElementById("modeEyebrow").textContent=info[0];document.getElementById("heading").textContent=info[1];document.getElementById("subheading").textContent=info[2];document.getElementById("runBtn").innerHTML=info[3]+" <span>↗</span>";
 document.getElementById("results").innerHTML='<div class="empty"><div class="empty-icon">✧</div><b>Ready when you are</b><p>Add your notes and generate your study result.</p></div>';
}));
const notes=document.getElementById("notes");
notes.addEventListener("input",()=>{let n=notes.value.trim().split(/\s+/).filter(Boolean).length;document.getElementById("wordCount").textContent=n+" words";});
document.getElementById("sampleBtn").addEventListener("click",()=>{
 document.getElementById("topic").value="Introduction to Data Structures";
 notes.value="A data structure is a way of organising and storing data so that it can be accessed and modified efficiently. Arrays store elements in contiguous memory locations and allow direct access using an index. Linked lists consist of nodes, where each node stores data and a reference to the next node. A stack follows the Last In First Out principle. A queue follows the First In First Out principle. Trees are hierarchical structures made of nodes connected by edges. Searching and sorting are common operations performed on data structures.";
 notes.dispatchEvent(new Event("input"));
});
document.getElementById("runBtn").addEventListener("click",async()=>{
 const text=notes.value.trim(),topic=document.getElementById("topic").value.trim(),btn=document.getElementById("runBtn"),out=document.getElementById("results");
 btn.disabled=true;btn.textContent="Working...";out.innerHTML='<div class="empty">Analysing your notes…</div>';
 try{
  const response=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,topic,mode:currentMode})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Something went wrong.");
  if(currentMode==="coach")renderCoach(data,out);
  if(currentMode==="plan")renderPlan(data,out);
  if(currentMode==="quiz")renderQuiz(data,out);
  if(currentMode==="cards")renderCards(data,out);
 }catch(e){out.innerHTML=`<div class="error">${escapeHtml(e.message)}</div>`;}
 finally{btn.disabled=false;btn.innerHTML=modeInfo[currentMode][3]+" <span>↗</span>";}
});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderCoach(d,o){o.innerHTML=`<div class="result-card"><h3>✧ Your quick summary</h3><p>${escapeHtml(d.summary)}</p></div><div class="result-card"><h3>Important keywords</h3><div class="chips">${d.keywords.map(k=>`<span class="chip">${escapeHtml(k)}</span>`).join("")}</div></div>`;}
function renderPlan(d,o){o.innerHTML=`<div class="result-card"><h3>Your revision plan</h3>${d.plan.map((p,i)=>`<div class="plan-item"><span class="number">${i+1}</span><div><b>${escapeHtml(p[0])}</b><p>${escapeHtml(p[1])}</p></div></div>`).join("")}</div>`;}
function renderQuiz(d,o){if(!d.quiz.length){o.innerHTML='<div class="error">Not enough keywords found. Try longer notes.</div>';return;}o.innerHTML=`<div class="result-card"><h3>Quick knowledge check</h3><form id="quizForm">${d.quiz.map((q,i)=>`<div class="quiz-item"><h4>${escapeHtml(q.question)}</h4>${q.options.map(opt=>`<label class="option"><input type="radio" name="q${i}" value="${escapeHtml(opt)}"> ${escapeHtml(opt)}</label>`).join("")}</div>`).join("")}<button class="primary" type="submit">Check answers</button><div id="score"></div></form></div>`;
 document.getElementById("quizForm").addEventListener("submit",e=>{e.preventDefault();let score=0;d.quiz.forEach((q,i)=>{let chosen=document.querySelector(`input[name="q${i}"]:checked`);if(chosen&&chosen.value===q.answer)score++;});document.getElementById("score").innerHTML=`<p class="score">You scored ${score} out of ${d.quiz.length}. Review your notes and try again!</p>`;});
}
function renderCards(d,o){o.innerHTML=`<div class="result-card"><h3>Your recall cards</h3>${d.cards.map((c,i)=>`<div class="flashcard"><b>${escapeHtml(c.term)}</b><div id="answer${i}" hidden><p>${escapeHtml(c.meaning)}</p></div><button class="reveal" type="button" data-target="answer${i}">Reveal meaning ↓</button></div>`).join("")}</div>`;
 o.querySelectorAll(".reveal").forEach(b=>b.addEventListener("click",()=>{let el=document.getElementById(b.dataset.target);el.hidden=!el.hidden;b.textContent=el.hidden?"Reveal meaning ↓":"Hide meaning ↑";}));
}
