// Small, readable references for comparison after an independent attempt.
export const solutions = [
  [
    "A letter sorter",
    "A tie between different desks is ambiguous. Group equal scores by department first so a tie between two billing letters can still route correctly. A fixed rule for invoice can handle the final ambiguous case when a business has an explicit priority policy.",
    `examples = [
    ("invoice paid", "billing"), ("card charged", "billing"),
    ("borrow book", "books"), ("find title", "books"),
    ("return item", "returns"), ("send back", "returns")
]

def route(text):
    words = set(text.lower().split())
    scores = [(len(words.intersection(x.split())), y) for x,y in examples]
    best = max(s for s,_ in scores)
    winners = {label for s,label in scores if s == best}
    return winners.pop() if best and len(winners)==1 else "review"

tests = [("My invoice", "billing"), ("card", "billing"),
         ("borrow title", "books"), ("send item", "returns"),
         ("unfamiliar", "books"), ("return invoice", "billing")]
counts = {"review":0, "wrong":0, "correct":0}
for text, truth in tests:
    predicted = route(text)
    result = "review" if predicted=="review" else "correct" if predicted==truth else "wrong"
    counts[result] += 1
    print(text, predicted)
print(counts)`,
  ],
  [
    "A reusable data checker",
    "Check required fields and types before ranges. Never let Python’s True count as a numerical score. Only accepted IDs enter the set of duplicates.",
    `import json
def validate(rows):
    accepted, rejected, seen = [], [], set()
    for i,row in enumerate(rows):
        key,score = row.get("id"),row.get("score")
        if type(key) is not int:
            reason = "bad ID"
        elif key in seen:
            reason = "duplicate"
        elif type(score) not in (float, int) or not 0 <= score <= 1:
            reason = "bad score"
        else:
            seen.add(key)
            accepted.append(row.copy())
            continue
        rejected.append([i,reason])
    return dict(version=1, accepted=accepted, rejected=rejected)

rows = [{"id":1,"score":0},{"id":2,"score":0.5},{},
        {"id":1,"score":1},{"id":3,"score":5}]
result = validate(rows)
assert result == validate(rows)
assert len(result["accepted"]) == 2
assert result["accepted"][0]["score"] == 0
assert [v[1] for v in result["rejected"]] == ["bad ID","duplicate","bad score"]
print(json.dumps(result,indent=2))`,
  ],
  [
    "A price estimator",
    "The average squared input is seven. The gradient is 14 times the weight error, so a step of 0.2 multiplies the error by −1.8 and overshoots farther each time.",
    `data = [(1,3),(2,6),(4,12)]
for rate in [0.001, 0.05, 0.2]:
    w = 0
    for step in range(20):
        gradient = sum(2*x*(w*x-y) for x,y in data)/len(data)
        w -= rate * gradient
        loss = sum((w*x-y)**2 for x,y in data)/len(data)
        if step in (0, 4, 19):
            print("rate", rate, "step", step+1, "loss", round(loss, 6))
    print("five items", 5*w, "error", abs(5*w-15))`,
  ],
  [
    "A clean sensor dataset",
    "Key the raw observations by event ID, then aggregate only available, valid values. A repeat with the same IDs leaves the result unchanged.",
    `from collections import defaultdict
from statistics import mean

def aggregate(rows, cutoff):
    hours = defaultdict(list)
    rejected = []
    unique = {row[0]:row for row in rows}
    for key,minute,temp,unit in unique.values():
        if minute >= cutoff:
            continue
        if unit != "C" or temp is None or not -50<=temp<=55:
            rejected.append(key)
            continue
        hours[minute//60].append(temp)
    return {h:mean(values) for h,values in hours.items()}, rejected

rows = [(1,12,19,"C"),(2,25,21,"C"),(3,70,18,"C"),
        (1,12,19,"C"),(4,74,None,"C")]
baseline = aggregate(rows, 120)
assert aggregate(rows*2,120) == baseline
assert aggregate(rows+[(5,140,40,"C")],120)==baseline
print("raw v1 -> features v1", baseline)`,
  ],
  [
    "Delivery prediction",
    "The split follows time. Tune the learning rate on validation only. Traffic delays are deliberately absent from the feature set, so describe what uncertainty remains even if the line beats the mean.",
    `from statistics import mean
data = [(i*7%10+1, 3+2*(i*7%10+1)+6*(i%6==0)) for i in range(25)]
train, valid, test = data[:15], data[15:20], data[20:]
def fit(rows,rate):
    w = b = 0
    for _ in range(240):
        pairs = [(x,w*x+b-y) for x,y in rows]
        w -= rate*mean(2*x*e for x,e in pairs)
        b -= rate*mean(2*e for x,e in pairs)
    return lambda x: w*x+b

def mae(model, rows):
    return round(mean(abs(model(x)-y) for x,y in rows),3)

rate = min([0.001,0.01,0.02],key=lambda r:mae(fit(train,r),valid))
line = fit(train+valid,rate)
baseline = lambda x: mean(y for _,y in train+valid)
for name, group in [("short",[r for r in test if r[0]<=5]),
                    ("long",[r for r in test if r[0]>5])]:
    print(name, "baseline",mae(baseline,group),"line",mae(line,group))
print("Review distances outside 1 to 10 km")`,
  ],
  [
    "A neural network by hand",
    "The fixed first layer maps one input to two features with weights +1 and −1. ReLU gates them. A learned two-to-one layer with no bias sums their contributions. Both final weights approach one.",
    `xs = [-3,-1,1,3]
def features(x):
    return [max(0,x),max(0,-x)]
def predict(x,w):
    return sum(a*b for a,b in zip(features(x),w))
def loss(w):
    return sum((predict(x,w)-abs(x))**2 for x in xs)/len(xs)

w = [0,0]
for epoch in range(12):
    grads = [sum(2*(predict(x,w)-abs(x))*features(x)[j] for x in xs)/len(xs) for j in range(2)]
    if epoch == 0:
        eps = 0.0001
        estimate=(loss([eps,0])-loss([-eps,0]))/(2*eps)
        assert abs(estimate-grads[0])<0.001
    print(epoch,"*"*round(loss(w)*8),round(loss(w),5))
    w = [v-0.1*g for v,g in zip(w,grads)]
for x in [-2,2]:
    print(x,predict(x,w))
    assert abs(predict(x,w)-abs(x))<0.1`,
  ],
  [
    "A signal inspector",
    "Use the first rising edge and the next falling edge as a deliberately simple detector. Noise can introduce an earlier false pair. Two empty masks count as a match in this convention.",
    `from random import Random
truth = set(range(6,13))
def detect(xs):
    start = None
    for i in range(1,len(xs)):
        change = xs[i]-xs[i-1]
        if change > 4 and start is None:
            start = i
        if change < -4 and start is not None:
            return set(range(start,i))
    return set()

def overlap(a,b):
    union = a.union(b)
    return len(a.intersection(b))/len(union) if union else 1

assert overlap(detect([1]*20),set())==1
for noise in (0,1,6):
    r = Random(42)
    signal = [10*(i in truth)+r.uniform(-noise,noise) for i in range(20)]
    mask = detect(signal)
    print("noise",noise,"positions",sorted(mask),"IoU",overlap(mask,truth))`,
  ],
  [
    "A tiny text generator",
    "Transitions depend on a single preceding word. Sampling recombines observed phrases but cannot remember the subject through a long sentence. A step limit prevents a cycle from running forever.",
    `from collections import Counter, defaultdict
from random import Random
rng = Random(2)
table = defaultdict(Counter)
for phrase in ["stars glow tonight","lamps glow softly","stars shine","lanterns glow tonight"]:
    words = ["<start>"] + phrase.split() + ["<end>"]
    for a,b in zip(words,words[1:]):
        table[a][b] += 1

def generate(sample, word="<start>"):
    result = []
    for _ in range(12):
        if word not in table:
            return "unknown starting word"
        counts = table[word]
        p = [v/sum(counts.values()) for v in counts.values()]
        assert abs(sum(p)-1)<1e-8
        word = rng.choices(list(counts),p)[0] if sample else max(counts,key=counts.get)
        if word=="<end>":
            break
        result.append(word)
    return " ".join(result)

print(generate(False))
print(generate(True))
print(generate(True,"unknown"))`,
  ],
  [
    "An evaluation bench",
    "Schema failure and a valid but wrong decision need different fixes. The release gate requires at least ten correct cases, zero invalid outputs and no missed review requests.",
    `import json
cases = [(word, group) for group, words in [
    ("billing",["fee","invoice","charged","card"]),
    ("returns",["send back","return","wrong size","exchange"]),
    ("review",["unclear","help","both","unknown"])] for word in words]
for version, price in [("A",1),("B",3)]:
    invalid = wrong = missed = 0
    by_group = {}
    for i,(message,target) in enumerate(cases):
        fixture = {"label":target}
        if version=="A" and i==1: fixture = {}
        if version=="A" and i==8: fixture = {"label":"returns"}
        if version=="B" and i==2: fixture = {"label":"review"}
        label = json.loads(json.dumps(fixture)).get("label")
        if label not in ["review","billing","returns"]:
            invalid += 1
        elif label!=target:
            wrong += 1
        missed += target=="review" and label!=target
        by_group[target] = by_group.get(target,0) + (label==target)
    print(version,by_group, "invalid",invalid,"wrong",wrong)
    print("cost",price*len(cases),"pass",invalid==missed==0 and wrong<=2)`,
  ],
  [
    "A cited knowledge assistant",
    "Filter before scoring. Both ranking passes use only authorized documents. This simple baseline abstains without a token match. Try replacing the substring ranking with a stronger method and recheck access.",
    `docs = [
    ("D1","public","returns need receipt"), ("D2","public","shipping takes two days"),
    ("D3","staff","staff allowance terms"), ("D4","public","support hours weekdays"),
    ("D5","staff","staff handbook rules"), ("D6","public","fees apply")]
def answer(query,role):
    visible = [(k,t) for k,r,t in docs if r in ("public",role)]
    words = set(query.split())
    rows = [(k,t) for k,t in visible if words.intersection(t.split())]
    scores = {}
    for metric in [lambda r: len(words.intersection(r[1].split())),
                   lambda r: int(query in r[1])]:
        for rank,(key,text) in enumerate(sorted(rows,key=metric,reverse=True),1):
            scores[key] = scores.get(key,0)+1/(60+rank)
    return [(k,dict(visible)[k]) for k in sorted(scores,key=scores.get,reverse=True)[:2]]

assert not answer("staff","public")
assert not answer("unknown","public")
tests = [("returns","D1"),("fees","D6"),("shipping","D2")]
found = 0
for query,target in tests:
    results = answer(query,"public")
    print(query,results)
    found += target in dict(results)
    assert all((k,"public",t) in docs for k,t in results)
print("recall@2",found/len(tests))`,
  ],
  [
    "A canary deployment simulator",
    "Both versions receive reproducible synthetic traffic. The p95 gate catches the slowdown even if the error count remains low. Keep the previous image and model version available until the candidate passes.",
    `from random import Random
from math import ceil
def predict(count:int, version:str):
    if type(count)!=int or count<0:
        raise ValueError("invalid count")
    return {"version":version,"estimate":2*count+1}
def gate(latencies,failures):
    n = len(latencies)
    if n<100: return "wait"
    p95 = sorted(latencies)[ceil(0.95*n)-1]
    return "rollback to v1" if p95>150 or failures/n>0.05 else "pass"
assert gate([1],0)=="wait"
for delay in [0,100]:
    rng = Random(1)
    logs = {"v1":[],"v2":[]}
    for i in range(1000):
        version = "v2" if i%10==0 else "v1"
        result = predict(i,version)
        latency = rng.randint(70,110)+(delay if version=="v2" else 0)
        logs[result["version"]].append((latency,rng.random()<0.01))
    for v,rows in logs.items():
        times = sorted(t for t,_ in rows)
        failures = sum(f for _,f in rows)
        print(v,times[ceil(len(times)*0.95)-1],failures/len(times),gate(times,failures))`,
  ],
  [
    "Capstone · An AI product dossier",
    "This small benchmark demonstrates the evaluation part of your dossier. A real submission also needs the architecture, data rights, named owner, recovery procedure, and limitations in your notes. Synthetic evidence alone cannot justify a rollout.",
    `from collections import defaultdict
docs = {"fees":"D1","returns":"D2","hours":"D3"}
aliases = {"price":"fees","refund":"returns"}
tests = [("short","fees","D1"),("short","refund","D2"),
         ("long","opening hours","D3"),("long","ticket price","D1"),
         ("short","unknown",None),("long","missing details",None)]
def resolve(text,mode):
    for word in text.split():
        if mode=="full": word=aliases.get(word,word)
        if word in docs: return docs[word]
    return None

for mode in ["baseline","no aliases","full"]:
    results = defaultdict(list)
    cost = 0
    for group,text,truth in tests:
        answer = None if mode=="baseline" else resolve(text,mode)
        cost += 1 if answer else 4  # manual review costs more here
        results[group].append(answer==truth)
    scores = {k:sum(v)/len(v) for k,v in results.items()}
    print(mode,scores,"cost",cost)
    print("pilot review" if min(scores.values())>=0.9 and cost<=14 else "hold")`,
  ],
];
