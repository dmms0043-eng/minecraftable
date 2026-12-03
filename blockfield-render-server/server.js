const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const crypto = require('crypto');
const PORT = process.env.PORT || 10000;
const rooms = new Map();
const server = http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/plain; charset=utf-8'});res.end('Blockfield multiplayer server is running.');});
const wss = new WebSocketServer({server, maxPayload: 16 * 1024});
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));}
function broadcast(room,obj,except){for(const c of room.clients){if(c!==except)send(c,obj);}}
wss.on('connection',(ws)=>{
  ws.id=crypto.randomUUID(); ws.room=null; ws.playerName='플레이어'; ws.isAlive=true; ws.lastPos=null;
  ws.on('pong',()=>ws.isAlive=true);
  ws.on('message',(raw)=>{
    let m; try{m=JSON.parse(raw.toString());}catch{return;}
    if(!m||typeof m.type!=='string')return;
    if(m.type==='join'){
      const code=String(m.room||'BLOCKFIELD').toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,20)||'BLOCKFIELD';
      ws.playerName=String(m.name||'플레이어').slice(0,12); ws.room=code;
      let room=rooms.get(code); const isNew=!room;
      if(!room){room={clients:new Set(),seed:Number.isInteger(m.seed)?m.seed:1,blocks:new Map()};rooms.set(code,room);}
      room.clients.add(ws);
      send(ws,{type:'welcome',id:ws.id,seed:room.seed,blocks:Array.from(room.blocks.values())});
      broadcast(room,{type:'playerJoined',id:ws.id,name:ws.playerName},ws);
      send(ws,{type:'players',players:Array.from(room.clients).filter(c=>c!==ws).map(c=>({id:c.id,name:c.playerName}))});
      return;
    }
    const room=ws.room&&rooms.get(ws.room); if(!room)return;
    if(m.type==='pos'){
      const x=Number(m.x),y=Number(m.y),z=Number(m.z),yaw=Number(m.yaw),pitch=Number(m.pitch);
      if([x,y,z,yaw,pitch].every(Number.isFinite)&&Math.abs(x)<100000&&Math.abs(y)<1000&&Math.abs(z)<100000){
        ws.lastPos={x,y,z,yaw,pitch}; broadcast(room,{type:'pos',id:ws.id,name:ws.playerName,x,y,z,yaw,pitch},ws);
      }
    } else if(m.type==='tpRandom'){
      const candidates=Array.from(room.clients).filter(c=>c!==ws&&c.readyState===WebSocket.OPEN&&c.lastPos);
      if(!candidates.length){send(ws,{type:'tpResult',ok:false,message:'이동할 다른 플레이어가 없습니다'});return;}
      const target=candidates[Math.floor(Math.random()*candidates.length)];
      const p=target.lastPos;
      send(ws,{type:'tpResult',ok:true,x:p.x+2,y:p.y+0.2,z:p.z+2,name:target.playerName});
    } else if(m.type==='chat'){
      const message=String(m.message||'').trim().slice(0,180);
      if(message)broadcast(room,{type:'chat',id:ws.id,name:ws.playerName,message},null);
    } else if(m.type==='block'){
      const x=m.x|0,y=m.y|0,z=m.z|0,b=m.block|0;
      if(Math.abs(x)>100000||Math.abs(z)>100000||y<0||y>=56||b<0||b>255)return;
      const key=`${x},${y},${z}`; room.blocks.set(key,[x,y,z,b]);
      broadcast(room,{type:'block',x,y,z,block:b},ws);
    }
  });
  ws.on('close',()=>{const room=ws.room&&rooms.get(ws.room);if(room){room.clients.delete(ws);broadcast(room,{type:'playerLeft',id:ws.id});if(!room.clients.size)rooms.delete(ws.room);}});
});
const heartbeat=setInterval(()=>{for(const ws of wss.clients){if(ws.isAlive===false){ws.terminate();continue;}ws.isAlive=false;ws.ping();}},30000);
wss.on('close',()=>clearInterval(heartbeat));
server.listen(PORT,'0.0.0.0',()=>console.log(`Blockfield server listening on ${PORT}`));
