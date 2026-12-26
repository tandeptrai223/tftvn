import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {Mesh,Group} from 'three';
const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true},appType:'custom'});
try {
  const {sovereign}=await server.ssrLoadModule('/src/components/LySovereign.ts');
  const model=sovereign(), head=new Mesh(model.head), tail=new Mesh(model.tail), legs=new Group();
  head.add(new Mesh(model.whisker),new Mesh(model.whisker));
  for(let i=0;i<4;i++)legs.add(new Mesh(model.foot));
  const positions=model.body.attributes.position;
  for(let i=0;i<180;i++){
    model.fly(1/30,2*Math.sin(i/21),i>39&&i<125,head,tail,legs);
    assert.equal(model.body.attributes.position,positions);
    assert(positions.array.every(Number.isFinite));
    assert(model.body.attributes.normal.array.every(Number.isFinite));
    for(const part of [head,tail,...legs.children])assert(Number.isFinite(part.position.length()+part.quaternion.length()));
    if(i===100)assert(head.position.distanceTo(tail.position)>5);
    if(i===179)assert(head.position.distanceTo(tail.position)<3);
  }
  console.log('Lý dragon coils, turns and glides with reusable geometry');
}finally{await server.close()}
