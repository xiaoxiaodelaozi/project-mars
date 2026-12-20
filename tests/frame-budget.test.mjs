import test from 'node:test'
import assert from 'node:assert/strict'
import {resolutionBudget} from '../src/frame-budget.js'
test('frame budget follows sustained load, with hysteresis, reset and a fixed-resolution override',()=>{
 const q=resolutionBudget()
 const tick=(hz,n)=>{for(let i=0;i<n;i++)q.sample(1/hz,true)}
 tick(20,36);q.sample(.86,true);tick(60,800);tick(30,200)
 assert.equal(q.factor,1)
 tick(21,75);assert.equal(q.factor,.88)
 tick(15,670);assert.equal(q.factor,.65)
 tick(60,215);assert.equal(q.factor,.65)
 tick(60,390);assert.equal(q.factor,.71)
 assert.equal(q.sample(.04,false),true)
 assert.equal(q.factor,1)
 tick(165,1700);assert.equal(q.factor,1)
})
