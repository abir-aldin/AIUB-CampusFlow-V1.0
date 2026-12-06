const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'campusflow.js'), 'utf8');
const roomFnsStart = source.indexOf('function inferRoomLocation(');
const roomFnsEnd = source.indexOf('function metric(', roomFnsStart);
const contextStart = source.indexOf('function currentContext(');
const contextEnd = source.indexOf('// Room-code rules supplied by the user:', contextStart);
assert.ok(roomFnsStart >= 0 && roomFnsEnd > roomFnsStart, 'room helpers found');
assert.ok(contextStart >= 0 && contextEnd > contextStart, 'currentContext found');

const dayNames = {SU:'Sunday',M:'Monday',T:'Tuesday',W:'Wednesday',R:'Thursday',F:'Friday',S:'Saturday'};
const dayOrder = Object.keys(dayNames);
const sandbox = {dayNames, dayOrder, flatMeetings: rows => rows, Intl, Object, Number, String};
vm.createContext(sandbox);
vm.runInContext(source.slice(roomFnsStart, roomFnsEnd), sandbox);
vm.runInContext(source.slice(contextStart, contextEnd), sandbox);

const infer = sandbox.inferRoomLocation;
const route = sandbox.buildWalkingRoute;

test('room code maps numeric prefix to Annex and floor from final three digits', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(infer('3201'))), {room:'3201',building:'Annex 3',isAnnex:true,hasLift:false,floor:2,floorLabel:'Floor 2'});
  assert.equal(infer('4102').building, 'Annex 4');
  assert.equal(infer('4102').floor, 1);
  assert.equal(infer('5301').floor, 3);
});

test('room code maps leading word to named building', () => {
  assert.equal(infer('D3201').building, 'Building D');
  assert.equal(infer('D3201').floor, 2);
  assert.equal(infer('North 5301').building, 'Building North');
  assert.equal(infer('North 5301').floor, 3);
});

test('DS and DN room prefixes are both normalized to Building D', () => {
  assert.equal(infer('DS3201').building, 'Building D');
  assert.equal(infer('DN4102').building, 'Building D');
  assert.equal(infer('DS 3201').building, 'Building D');
  const result = route({room:'DS3201'}, {room:'DN4102'});
  assert.equal(result.sameBuilding, true);
  assert.ok(result.steps.some(x => /same building: Building D/i.test(x)));
  assert.ok(result.steps.some(x => /Building D.*lift/i.test(x)));
});

test('floor is not guessed when fewer than three digits are present', () => {
  assert.equal(infer('Lab 2').floor, null);
  assert.equal(infer('Lab 2').floorLabel, 'Floor not detected');
});

test('same named building uses lift', () => {
  const result = route({room:'D3201'}, {room:'D4102'});
  assert.equal(result.sameBuilding, true);
  assert.ok(result.steps.some(x => /use the lift/i.test(x)));
  assert.ok(!result.steps.some(x => /no lift/i.test(x)));
});

test('Annex 9 has a lift', () => {
  assert.equal(infer('9201').building, 'Annex 9');
  assert.equal(infer('9201').hasLift, true);
  const result = route({room:'9201'}, {room:'9301'});
  assert.equal(result.sameBuilding, true);
  assert.ok(result.steps.some(x => /use the lift in Annex 9/i.test(x)));
  assert.ok(!result.steps.some(x => /no lift|use the stairs/i.test(x)));
});

test('Annex 9 to another building uses its lift to reach ground level', () => {
  const result = route({room:'9201'}, {room:'D4102'});
  assert.ok(result.steps.some(x => /Annex 9.*lift.*ground level/i.test(x)));
  assert.ok(result.steps.some(x => /walk from Annex 9 to Building D/i.test(x)));
  assert.ok(result.steps.some(x => /lift in Building D.*Floor 1/i.test(x)));
});

test('another Annex to Annex 9 uses stairs at origin and lift at destination', () => {
  const result = route({room:'3201'}, {room:'9201'});
  assert.ok(result.steps.some(x => /Annex 3.*stairs.*ground level/i.test(x)));
  assert.ok(result.steps.some(x => /walk from Annex 3 to Annex 9/i.test(x)));
  assert.ok(result.steps.some(x => /lift in Annex 9.*Floor 2/i.test(x)));
  assert.ok(!result.steps.some(x => /Annex 9.*no lift/i.test(x)));
});

test('same Annex uses stairs, not lift', () => {
  const result = route({room:'3201'}, {room:'3301'});
  assert.equal(result.sameBuilding, true);
  assert.ok(result.steps.some(x => /stairs/i.test(x)));
  assert.ok(!result.steps.some(x => /use the lift/i.test(x)));
});

test('same Annex and same floor does not suggest lift or stairs', () => {
  const result = route({room:'3201'}, {room:'3202'});
  assert.ok(result.steps.some(x => /already on floor 2/i.test(x)));
  assert.ok(!result.steps.some(x => /use the lift|use the stairs/i.test(x)));
});

test('missing previous class does not invent an origin', () => {
  const result = route(null, {room:'D4102'});
  assert.ok(result.steps.some(x => /starting point is not available/i.test(x)));
  assert.ok(result.steps.some(x => /use the lift/i.test(x)));
});

test('Annex to another Annex descends source stairs and ascends destination stairs', () => {
  const result = route({room:'3201'}, {room:'4102'});
  assert.ok(result.steps.some(x => /Annex 3.*stairs.*ground level/i.test(x)));
  assert.ok(result.steps.some(x => /walk from Annex 3 to Annex 4/i.test(x)));
  assert.ok(result.steps.some(x => /Annex 4.*stairs.*Floor 1/i.test(x)));
});

test('Annex to named building uses source stairs and destination lift', () => {
  const result = route({room:'3201'}, {room:'D4102'});
  assert.ok(result.steps.some(x => /Annex 3.*stairs.*ground level/i.test(x)));
  assert.ok(result.steps.some(x => /walk from Annex 3 to Building D/i.test(x)));
  assert.ok(result.steps.some(x => /Building D.*lift.*Floor 1/i.test(x)));
});

test('named building to Annex walks to Annex and uses stairs', () => {
  const result = route({room:'D3201'}, {room:'4102'});
  assert.ok(result.steps.some(x => /walk from Building D to Annex 4/i.test(x)));
  assert.ok(result.steps.some(x => /Annex 4.*stairs.*Floor 1/i.test(x)));
});

test('previous class is found on the prior teaching day', () => {
  // Monday 7 Dec 2026, 08:00 in Dhaka: Sunday class is the origin, Monday class is next.
  const schedule = [
    {day:'SU',start:540,end:600,room:'3201',code:'PREV'},
    {day:'M',start:600,end:690,room:'D4102',code:'NEXT'}
  ];
  const now = new Date('2026-12-07T08:00:00+06:00');
  const context = sandbox.currentContext(schedule, now);
  assert.equal(context.previous.code, 'PREV');
  assert.equal(context.next.code, 'NEXT');
  assert.equal(context.previousToday, null);
});

test('current class becomes the journey origin', () => {
  const schedule = [
    {day:'M',start:600,end:690,room:'D3201',code:'CURRENT'},
    {day:'M',start:720,end:810,room:'D4102',code:'NEXT'}
  ];
  const now = new Date('2026-12-07T11:00:00+06:00');
  const context = sandbox.currentContext(schedule, now);
  assert.equal(context.current.code, 'CURRENT');
  assert.equal(context.next.code, 'NEXT');
});
