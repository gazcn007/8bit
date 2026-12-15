import * as T from 'three';
// Use the actual instance bounds, not just the footprints. Ignore low curbs and overhead cables.
export function obstructions(props,...roots){
  const m=new T.Matrix4(),aabb=new T.Box3();
  for(const root of roots){
    root.updateMatrixWorld(true);
    root.traverse(mesh=>{
      if(!mesh.isInstancedMesh)return;
      const g=mesh.geometry;
      g.computeBoundingBox();
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m);
        aabb.copy(g.boundingBox).applyMatrix4(m.premultiply(mesh.matrixWorld));
        const {min:p,max:q}=aabb;
        if(p.y>1.852||q.y<.137||p.x>8||q.x< -8)continue;
        props.push([p.x,q.x,p.z,q.z]);
      }
    })
  }
}
