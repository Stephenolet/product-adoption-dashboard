// Exercise the generated page's rendering logic with a minimal DOM.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('dashboard.html','utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element {
  constructor(){this.children=[];this.style={};this.attrs={};this.events={};this.classList={toggle(){}};}
  setAttribute(k,v){this.attrs[k]=v;}
  append(...x){this.children.push(...x);}
  replaceChildren(...x){this.children=x;}
  addEventListener(k,f){this.events[k]=f;}
}
const elements={};
const document={
  getElementById(id){assert(html.includes('id="'+id+'"'),'Missing '+id);return elements[id]??=(new Element());},
  createElement(){return new Element();},createElementNS(){return new Element();},
  querySelectorAll(){return elements.weekNav.children;}
};
vm.runInNewContext(js,{document,console});
assert.equal(elements.weekNav.children.length,8);
let previous=0;
for(const b of elements.weekNav.children){
  b.events.click();
  const n=Number(elements.kpiEnrolled.textContent.replace(/,/g,''));
  assert(n>previous);previous=n;
  assert(elements.enrollChart.children.length && elements.typeChart.children.length);
  assert(elements.distBody.innerHTML.includes('Zone A'));
  assert(elements.flagList.innerHTML.includes('Unpaid orders'));
}
console.log('All eight weeks rendered and cumulative enrollments increased.');
