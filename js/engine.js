'use strict';
globalThis.FG={
  create(name){return {version:1,name,phase:'intro',line:0,team:[],friends:{},seen:{},bank:0,runs:0,best:0,clears:0,talk:{},run:null,route:['field','wood','cave']}},
  befriend(s,id){s.seen[id]=true;s.friends[id]??=1;if(s.team.length<2&&!s.team.includes(id))s.team.push(id)},
};
