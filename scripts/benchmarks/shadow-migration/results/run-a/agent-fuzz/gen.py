import json, random, sys
random.seed(int(sys.argv[1])); N=int(sys.argv[2])
W=["", " ", "a", "END", " END ", "Café", "日本", "😀", "x\ny", "it's", 'say "hi"', " pad ", "\x1c", "\x7f", "\ud800", "͸", "tab\t", " ", "get_weather", "get_weather\n", "a b", "A"*64, "A"*65, "small", " Large ", "LATEST", "huge", "\U0010ffff", "abc\\d"]
def r(c): return random.choice(c)
def rs(): return r(W)
def anyv(d=0):
    k=random.randint(0,9 if d<2 else 6)
    return [None,True,False,0,1,-3,2**70,1.5,0.1,1e22,1e-7,float('nan'),float('inf'),rs(),rs(),[],{}][k] if k<=6 else ([anyv(d+1) for _ in range(random.randint(0,3))] if k<9 else {rs():anyv(d+1) for _ in range(random.randint(0,3))})
def content():
    c=random.random()
    if c<.5: return rs() if random.random()<.5 else "Hello "+rs()
    if c<.6: return anyv()
    bl=[]
    for _ in range(random.randint(0,3)):
        t=r(["text","tool_use","tool_result","video",None])
        b={"type":t}
        if random.random()<.9:
            b.update({"text":rs(),"id":rs(),"name":rs(),"input":r([{},{"a":1,"é":[1,2.5]}, "no", {"z":rs(),"b":anyv()}]),"tool_use_id":rs(),"content":anyv()})
            for k in list(b):
                if random.random()<.15: del b[k]
        bl.append(b)
    return bl
def tool():
    t={"name":r(["get_weather","x","a b","get_weather\n",None,5,"A"*64,"x-y_z"]),"input_schema":r([{},{"type":"object","é":1},"s",None,{"b":1,"a":[1.0]}])}
    if random.random()<.5: t["description"]=r(["d"," a \n b ",None,5,"é  x"])
    return t
def req():
    q={}
    if random.random()<.95: q["model"]=r(["small-1","large-1","small","latest"," Large ","huge","Smäll",None,5,"it's","\ud800x"])
    if random.random()<.95: q["max_tokens"]=r([1,100,4096,4097,8192,0,-1,True,False,100.0,"100",None,2**80,50])
    if random.random()<.5: q["temperature"]=r([0,1,0.5,0.125,0.375,0.005,0.015,0.123,1.5,-0.0,True,False,"x",None,float('nan'),float('inf'),2,2**70,1e-300,0.995])
    if random.random()<.3: q["system"]=r([" Be brief. ","   ","",None,5,["x"],"é\n"])
    if random.random()<.9:
        if random.random()<.6:
            q["messages"]=[{"role":"user" if i%2==0 else "assistant","content":content() if random.random()<.5 else "m"+str(i)} for i in range(random.randint(1,4))]
        else:
            q["messages"]=r([[],None,"x",[1],[{"role":r(["user","assistant",None,5,"system",["a"],{"a":1.5},1.0,"it's"]),"content":content()}],[{"role":"user","content":content()},{"role":"user","content":"b"}]])
    if random.random()<.4: q["tools"]=r([[tool() for _ in range(random.randint(0,3))],None,"x",{}])
    if random.random()<.4: q["stop_sequences"]=r([[rs() for _ in range(random.randint(0,6))],["END"],[" END ","END","","abc"],None,"x",["a",1]])
    if random.random()<.3: q["thinking"]=anyv()
    if random.random()<.3: q["metadata"]=r([{"user_id":anyv()},{"user_id":"abcdefghijklmnopqrstuvwxyz"},{},None,"x",[1],{"user_id":"😀"*20}, 0])
    return q if random.random()<.97 else anyv()
def ev():
    t=r(["text","text","text","think","tool_start","tool_json","tool_json","tool_end","stop","zzz",None])
    e={"t":t}
    v=r([rs(),rs(),rs(),"one END two","Hello there friend","Done.\n\n",'{"city": ','"Paris"}','{"a":1,"a":2}','[1]','{"x":NaN,"y":1e999,"z":-0,"w":0.1e1}','{"é":"\\ud83d\\ude00\\ud800"}','{"a":01}','{"a":1,}',' ','\x0b{}',"{}","1"*5000, "[" * 993+"]"*993, "["*995+"]"*995, '{"a":'*900+'1'+'}'*900, '"\\u+123"', '{"k": "\\/\\b"}'])
    e.update({"v":v if random.random()<.97 else anyv(),"id":r(["t1",rs(),None,1,{"b":1,"a":2}]),"name":r(["ping",rs(),None,["x"]]),"reason":r(["end_turn","tool_use",rs(),None,5,{"b":[1.5],"a":2}])})
    for k in list(e):
        if random.random()<.04: del e[k]
    return e
def script():
    c=random.random()
    if c<.04: return r([None,0,"",{},False,"abc",5,True,{"a":1},[1],["text"]])
    return [ev() for _ in range(random.randint(0,7))]
def good():
    q={"model":r(["small-1","large-1","small"," Large "]),"max_tokens":r([1,100,4096]),"messages":[{"role":"user","content":content()}]}
    if not isinstance(q["messages"][0]["content"],(str,list)): q["messages"][0]["content"]="hi"
    f=req()
    if isinstance(f,dict):
        for k in random.sample(list(f),min(len(f),random.randint(0,3))):
            if k!="messages": q[k]=f[k]
        if random.random()<.3 and "messages" in f: q["messages"]=f["messages"]
    return q
def sane_script():
    return [ev() for _ in range(random.randint(0,7))]
for i in range(N):
    case={"id":r([i,str(i),None,{"a":[i]},1.5]),"request":good() if random.random()<.8 else req(),"script":script()}
    if random.random()<.02: del case[r(["id","request","script"])]
    print(json.dumps(case, ensure_ascii=not (random.random()<.5 and 'ud800' not in json.dumps(case))))
