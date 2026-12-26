'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {verifyBearerToken}=require('./auth');
const userId='123e4567-e89b-42d3-a456-426614174000';
const env={SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test_key'};
test('rejects a missing or malformed bearer token',async()=>{
 await assert.rejects(()=>verifyBearerToken(undefined,env,async()=>{throw Error('fetch must not be called')}),e=>e.status===401);
 await assert.rejects(()=>verifyBearerToken('Basic abc',env,async()=>{throw Error('fetch must not be called')}),e=>e.status===401);
});
test('rejects requests when Supabase server configuration is missing',async()=>{
 await assert.rejects(()=>verifyBearerToken('Bearer x',{},async()=>({})),e=>e.status===503);
});
test('validates access token with Supabase Auth and returns only trusted identity fields',async()=>{
 let url='',headers;
 const identity=await verifyBearerToken('Bearer user-access-token',env,async(u,o)=>{url=u;headers=o.headers;return {ok:true,status:200,json:async()=>({id:userId,email:'person@example.test',user_metadata:{role:'admin'}})}});
 assert.equal(url,'https://example.supabase.co/auth/v1/user');
 assert.equal(headers.apikey,env.SUPABASE_PUBLISHABLE_KEY);
 assert.equal(headers.Authorization,'Bearer user-access-token');
 assert.deepEqual(identity,{sub:userId,claims:{sub:userId,email:'person@example.test'}});
});
test('rejects a token refused by Supabase Auth',async()=>{
 await assert.rejects(()=>verifyBearerToken('Bearer invalid-token',env,async()=>({ok:false,status:401,json:async()=>({})})),e=>e.status===401);
});
