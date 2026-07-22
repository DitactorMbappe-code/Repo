// 1. BAN DO VAC DO THI
const roads = [
    "Alice's House-Bob's House", "Alice's House-Cabin",
    "Alice's House-Post Office", "Bob's House-Town Hall",
    "Daria's House-Ernie's House", "Daria's House-Town Hall",
    "Ernie's House-Grete's House", "Grete's House-Farm",
    "Grete's House-Shop", "Marketplace-Farm",
    "Marketplace-Post Office", "Marketplace-Shop",
    "Marketplace-Town Hall", "Shop-Town Hall"
];

function buildGraph(edges) {
    let graph = Object.create(null);
    function addEdge(from, to) {
        if (graph[from] == null) graph[from] = [to];
        else graph[from].push(to);
    }
    for (let [from, to] of edges.map(r => r.split("-"))) {
        addEdge(from, to);
        addEdge(to, from);
    }
    return graph;
}

const roadGraph = buildGraph(roads);

// In ban do ket noi
function printMapConnections(graph) {
    console.log("=== BAN DO KET NOI ===");
    for (let node of Object.keys(graph)) {
        console.log(`${node} -> [ ${graph[node].join(", ")} ]`);
    }
    console.log("\n");
}

// 2. TRANG THAI LANG
class VillageState {
    constructor(place, parcels) {
        this.place = place;
        this.parcels = parcels;
    }

    move(destination) {
        if (!roadGraph[this.place].includes(destination)) return this;
        let parcels = this.parcels.map(p => {
            if (p.place != this.place) return p;
            return { place: destination, address: p.address };
        }).filter(p => p.place != p.address);

        return new VillageState(destination, parcels);
    }

    static random(parcelCount = 5) {
        let parcels = [];
        for (let i = 0; i < parcelCount; i++) {
            let address = randomPick(Object.keys(roadGraph));
            let place;
            do {
                place = randomPick(Object.keys(roadGraph));
            } while (place == address);
            parcels.push({ place, address });
        }
        return new VillageState("Post Office", parcels);
    }
}

function randomPick(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// In danh sach goi hang
function printParcels(state) {
    console.log(`=== DANH SACH GOI HANG (${state.parcels.length} goi) ===`);
    console.log(`Bat dau tai: [${state.place}]`);
    state.parcels.forEach((p, i) => {
        console.log(`Goi ${i + 1}: [${p.place}] -> [${p.address}]`);
    });
    console.log("\n");
}

// 3. TIM DUONG NGAN NHAT (BFS)
function findRoute(graph, from, to) {
    let work = [{ at: from, route: [] }];
    for (let i = 0; i < work.length; i++) {
        let { at, route } = work[i];
        for (let next of graph[at]) {
            if (next == to) return route.concat(next);
            if (!work.some(w => w.at == next)) {
                work.push({ at: next, route: route.concat(next) });
            }
        }
    }
}

// 4. BA ROBOT CUA TAC GIA
function randomRobot(state) {
    return { direction: randomPick(roadGraph[state.place]) };
}

const mailRoute = [
    "Alice's House", "Cabin", "Alice's House", "Bob's House",
    "Town Hall", "Daria's House", "Ernie's House",
    "Grete's House", "Shop", "Grete's House", "Farm",
    "Marketplace", "Post Office"
];

function routeRobot(state, memory) {
    if (memory.length == 0) memory = mailRoute;
    return { direction: memory[0], memory: memory.slice(1) };
}

function goalOrientedRobot({ place, parcels }, route) {
    if (route.length == 0) {
        let parcel = parcels[0];
        if (parcel.place != place) {
            route = findRoute(roadGraph, place, parcel.place);
        } else {
            route = findRoute(roadGraph, place, parcel.address);
        }
    }
    return { direction: route[0], memory: route.slice(1) };
}

// 5. HAM CHAY ROBOT
function runRobot(state, robot, memory = []) {
    console.log(`--- CHAY: ${robot.name} ---`);
    for (let turn = 0; ; turn++) {
        if (state.parcels.length == 0) {
            console.log(`Xong trong ${turn} buoc.\n`);
            break;
        }
        let action = robot(state, memory);
        state = state.move(action.direction);
        memory = action.memory;
        console.log(`Move on to ${action.direction}`);
    }
}

// === THUC THI ===

// 1. In ban do
printMapConnections(roadGraph);

// 2. Tao va in goi hang ngau nhien
let testTask = VillageState.random(5);
printParcels(testTask);

// 3. Chay 3 robot
runRobot(testTask, randomRobot);
runRobot(testTask, routeRobot, []);
runRobot(testTask, goalOrientedRobot, []);
runRobot(testTask, efficientRobot, []);
function efficientRobot({ place, parcels }, route) {
    if (route.length == 0) {
        let bestRoute = null;
        let bestScore = Infinity;

        // Duyệt qua toàn bộ các gói hàng để tìm lộ trình tốt nhất tiếp theo
        for (let parcel of parcels) {
            // Xác định xem cần đi nhặt gói hàng (pickUp) hay đi giao (address)
            let isPickUp = parcel.place != place;
            let path = findRoute(roadGraph, place, isPickUp ? parcel.place : parcel.address);

            // Tính điểm: Ưu tiên quãng đường ngắn nhất và ưu tiên nhặt hàng (-0.5 điểm)
            let score = path.length - (isPickUp ? 0.5 : 0);

            // Chọn lộ trình có điểm số thấp nhất (tối ưu nhất)
            if (score < bestScore) {
                bestRoute = path;
                bestScore = score;
            }
        }
        route = bestRoute;
    }
    
    // Trả về hướng đi tiếp theo và lưu các bước còn lại vào bộ nhớ (memory)
    return { direction: route[0], memory: route.slice(1) };
}