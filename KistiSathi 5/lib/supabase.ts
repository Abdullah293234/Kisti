// Demo-only data layer. No network requests, credentials, or backend required.
type Row = Record<string, any>;
const now = new Date().toISOString();
const seed: Record<string, Row[]> = {
  profiles: [{id:'demo-user',full_name:'Demo Borrower',phone:'01700000000',role:'borrower',branch_id:'branch-01'}],
  borrowers: [{id:'borrower-01',profile_id:'demo-user',full_name:'Demo Borrower',phone:'01700000000',borrower_code:'KS-1001',branch_id:'branch-01'}],
  hardship_cases: [
    {id:'case-1001',case_number:'KS-HC-1001',status:'under_review',reason:'Temporary income disruption',description:'Demo hardship case for preview.',created_at:now},
    {id:'case-1002',case_number:'KS-HC-1002',status:'approved',reason:'Medical expenses',description:'Sample approved case.',created_at:now}
  ],
  loans: [{id:'loan-01',borrower_id:'borrower-01',loan_number:'KS-LN-2025-001',principal_amount:50000,outstanding_amount:18500,status:'active',started_at:now}],
  payments: [
    {id:'payment-01',borrower_id:'borrower-01',amount:2500,status:'paid',paid_at:now,receipt_number:'DEMO-RCPT-001'},
    {id:'payment-02',borrower_id:'borrower-01',amount:2500,status:'paid',paid_at:now,receipt_number:'DEMO-RCPT-002'}
  ],
  complaints: [{id:'complaint-01',subject:'Demo complaint',status:'received',created_at:now}],
  notifications: [{id:'notice-01',title:'Welcome to KistiSathi Demo',body:'Explore the sample screens and clickable actions.',created_at:now,read_at:null}],
  case_activity_logs: [{id:'log-01',case_id:'case-1001',action:'Case submitted',note:'Sample activity for demonstration.',created_at:now}]
};
const copy = (v: Row[]) => v.map(x=>({...x}));
class Query {
  table: string; rows: Row[]; filters: ((r:Row)=>boolean)[]=[]; countMode=false; head=false;
  constructor(table:string){this.table=table;this.rows=copy(seed[table]??[]);}
  select(_columns?:string,_opts?:any){this.countMode=Boolean(_opts?.count);this.head=Boolean(_opts?.head);return this;}
  eq(key:string,value:any){this.filters.push(r=>r[key]===value);return this;}
  order(key:string,opts?:any){this.rows.sort((a,b)=>String(a[key]??'').localeCompare(String(b[key]??''))*(opts?.ascending===false?-1:1));return this;}
  async maybeSingle(){return {data:this.result()[0]??null,error:null};}
  async single(){return {data:this.result()[0]??null,error:null};}
  async insert(values:Row|Row[]){const items=Array.isArray(values)?values:[values];const target=seed[this.table]??(seed[this.table]=[]);target.unshift(...items.map((v,i)=>({id:v.id??'demo-'+Date.now()+'-'+i,created_at:now,status:v.status??'received',...v})));return {data:items,error:null};}
  result(){return this.rows.filter(r=>this.filters.every(fn=>fn(r)));}
  then(resolve:(v:any)=>any,reject:(e:any)=>any){const rows=this.result();return Promise.resolve({data:this.head?[]:rows,error:null,count:this.countMode?rows.length:null}).then(resolve,reject);}
}
export const isSupabaseConfigured = false;
export const supabase = {
  from:(table:string)=>new Query(table),
  auth:{
    signInWithPassword:async({email}:{email:string})=>({data:{session:{user:{id:'demo-user',email}}},error:null}),
    signOut:async()=>({error:null}),
    getUser:async()=>({data:{user:{id:'demo-user',email:'demo@kistisathi.test'}}}),
    resetPasswordForEmail:async()=>({error:null})
  }
} as any;
