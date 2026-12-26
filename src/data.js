/* ===== ข้อมูลชิ้นส่วน + โจทย์ (แก้ไข/เพิ่มโจทย์ได้ที่ไฟล์นี้ แล้วรัน build.ps1) ===== */
const W = 1800, H = 1400;           // ขนาดถาดในหน่วยของเกม
const SEGS = [
  { k:'situs', t:'Visceral situs',   opt:['Situs solitus','Situs inversus','Situs ambiguous'] },
  { k:'pos',   t:'Cardiac position', opt:['Levocardia','Dextrocardia','Mesocardia'] },
  { k:'sv',    t:'Systemic veins',   },
  { k:'pv',    t:'Pulmonary veins',  },
  { k:'atr',   t:'Atrium',           },
  { k:'ven',   t:'Ventricles',       },
  { k:'av',    t:'AV relation',      opt:['AV concordance','AV discordance','DILV','Unbalanced AVCD','Balanced AVCD'] },
  { k:'va',    t:'VA relation',      opt:['VA concordance','VA discordance','DORV'] },
  { k:'pa',    t:'Pulmonary artery', },
  { k:'ao',    t:'Aorta',            },
  { k:'sh',    t:'Shunts',           },
];
/* k = สเกลเริ่มต้น (ปรับให้ชิ้นที่ export มาเล็กกว่าเข้าชุดกัน), pin = จุดยึดในพิกัดของรูป (px) */
const S = 1.093;
const PIECES = {
  '01':{g:'situs',n:'Liver, right'}, '02':{g:'situs',n:'Liver, left'}, '03':{g:'situs',n:'Liver, midline'},
  '04':{g:'situs',n:'Spleen, left'}, '05':{g:'situs',n:'Spleen, right'}, '06':{g:'situs',n:'Polysplenia'},
  '07':{g:'situs',n:'Stomach, left'}, '08':{g:'situs',n:'Stomach, right'},
  '09':{g:'atr',n:'RA on right'}, '10':{g:'atr',n:'RA on left',k:S}, '11':{g:'atr',n:'LA on left'}, '12':{g:'atr',n:'LA on right',k:S},
  '13':{g:'ven',n:'RV on right'}, '14':{g:'ven',n:'RV on left'}, '15':{g:'ven',n:'Hypoplastic RV, right',k:S}, '16':{g:'ven',n:'Hypoplastic RV, left',k:S},
  '17':{g:'ven',n:'LV on left'}, '18':{g:'ven',n:'LV on right'}, '19':{g:'ven',n:'Hypoplastic LV, left',k:S}, '20':{g:'ven',n:'Hypoplastic LV, right',k:S},
  '21':{g:'ven',n:'DILV, RV on right',k:S}, '22':{g:'ven',n:'DILV, RV on left',k:S}, '23':{g:'ven',n:'Balanced AVCD',k:S}, '24':{g:'ven',n:'Unbalanced AVCD',k:S},
  '25':{g:'sv',n:'Azygos, right'}, '26':{g:'sv',n:'Azygos, left'}, '27':{g:'sv',n:'SVC 1'}, '28':{g:'sv',n:'SVC 2'},
  '29':{g:'sv',n:'Hepatic veins'}, '30':{g:'sv',n:'IVC, right'}, '31':{g:'sv',n:'IVC, left'},
  '32':{g:'pa',n:'MPA + branches',pin:[296,500]}, '33':{g:'pa',n:'Pulmonary stenosis',pin:[299,508]}, '34':{g:'pa',n:'Branch PAs only'},
  '35':{g:'ao',n:'Asc. aorta, left arch',pin:[53,640]}, '36':{g:'ao',n:'Asc. aorta, right arch',pin:[96,672]}, '37':{g:'ao',n:'Hypoplastic asc. aorta',pin:[27,645]},
  '38':{g:'ao',n:'Desc. aorta, left',pin:[4,91]}, '39':{g:'ao',n:'Left + coarctation',pin:[4,91]}, '40':{g:'ao',n:'Left + MAPCAs',pin:[36,91]},
  '41':{g:'ao',n:'Desc. aorta, right',pin:[142,91]}, '42':{g:'ao',n:'Right + coarctation',pin:[147,91]}, '43':{g:'ao',n:'Right + MAPCAs',pin:[245,91]},
  '44':{g:'pv',n:'Left PVs'}, '45':{g:'pv',n:'Right PVs'}, '52':{g:'pv',n:'TAPVR 1'}, '53':{g:'pv',n:'TAPVR 2'},
  '46':{g:'sh',n:'VSD, large'}, '47':{g:'sh',n:'VSD, small'}, '48':{g:'sh',n:'ASD, large'}, '49':{g:'sh',n:'ASD, small'},
  '50':{g:'sh',n:'PDA, blue'}, '51':{g:'sh',n:'PDA, red'},
};
for (const i of ['01','02','03']) PIECES[i].k = .7;
for (const i of ['04','05','07','08']) PIECES[i].k = .75;
/* ชิ้นที่ถือว่าใช้แทนกันได้ตอนตรวจ */
const SAME = { '28':'27', '51':'50' };

/* ตำแหน่งมาตรฐานที่ใช้วาดเฉลย: [x, y, หมุน(องศา), สเกล] ของจุด pin (หรือกึ่งกลางถ้าไม่มี pin) */
const AT = {
  '01':[560,1215], '02':[1240,1215], '03':[900,1235], '04':[1340,1200], '05':[460,1200], '06':[330,1200], '07':[1120,1230], '08':[680,1230],
  '27':[725,215], '28':[1075,215], '25':[600,255], '26':[1200,255], '30':[517,813], '31':[1283,813], '29':[528,612,50],
  '44':[1268,470], '45':[532,440], '52':[1100,640], '53':[1000,290],
  '09':[743,476], '12':[743,476], '11':[1058,476], '10':[1058,476],
  '13':[749,837], '18':[749,837], '15':[749,837], '20':[749,837], '14':[1052,837], '17':[1052,837], '16':[1052,837], '19':[1052,837],
  '21':[900,837], '22':[900,837], '23':[900,837], '24':[900,837],
  '46':[900,815], '47':[900,800], '48':[900,500], '49':[900,520],
  '32':[795,712,6], '33':[795,715,6], '34':[890,268],
  '35':[1008,716,-6], '37':[1012,716,-6], '38':[1042,172,-8], '39':[1042,172,-8], '40':[1042,172,-8],
  '36':[792,716,6], '41':[758,158,8], '42':[758,158,8], '43':[758,158,8],
  '50':[1092,228,-75], '51':[1092,228,-75],
};
/* ลำดับซ้อนของเฉลย (ล่าง → บน) */
const ORDER = ['01','02','03','07','08','04','05','06','38','39','40','41','42','43','27','28','25','26','30','31','29','44','45',
  '09','10','11','12','13','14','15','16','17','18','19','20','21','22','23','24','52','53','46','47','48','49','32','33','34','35','36','37','50','51'];

const CONC = { RA:'RV', LA:'LV' }, DISC = { RA:'LV', LA:'RV' };
const WORK = 'Work it out from the AV relation';
const ORGANS = ['04','05','06','07','08'];
/* หัวใจที่ขยับในหน้าแรก */
/* เฉลยเอียงหัวใจตาม cardiac position (องศา, ลบ = apex ชี้ซ้ายของผู้ป่วย) */
const TILT = { Levocardia:-18, Mesocardia:0, Dextrocardia:18 };
const HERO = { use:['27','30','44','45','09','11','13','17','46','32','35','38','51'] };
/* โจทย์จาก "Segmental approach_quiz.pptx" (Quest n = สไลด์ n)
   use = ชิ้นในเฉลย, alt = ชิ้นที่ใช้แทนได้, opt = มีเพิ่มได้ไม่ถือว่าผิด (โจทย์ไม่ได้ระบุ)
   free = segment ที่โจทย์ไม่ได้ระบุ ไม่คิดคะแนน (เฉลยวาดแบบปกติ)
   av = ห้องล่างที่ atrium ต้องอยู่เหนือ, ao/pa = ห้องที่โคนเส้นเลือดต้องออก, rel:'d' = aorta อยู่ขวาของ PA
   show = วาดในเฉลยแต่ไม่บังคับ, still = หลอดเลือดดำที่ไม่ต้องเลื่อนตามตอนหัวใจเอียง
   ord = ลำดับที่แสดงในระดับนั้น, off = เอาออกจากรายการโจทย์ (คงช่องไว้ให้เลข #quest-n และงานที่บันทึกไว้ของข้ออื่นไม่เลื่อน)
   at = ตำแหน่งเฉพาะเคส (desc. aorta และ PDA ต่อกับ arch ให้เอง ใส่แค่มุมหมุนที่ da) */
const CASES = [
  { dx:'Congenitally corrected TGA (AV and VA discordance) with small PFO and right aortic arch',
    use:['01','04','07','27','30','44','45','09','11','14','18','49','32','36','41'], av:DISC, ao:'RV', pa:'LV',
    at:{'36':[942,705,1],'32':[760,702,2]}, da:14,
    s:{situs:'Situs solitus',pos:'Levocardia',sv:'Atrial situs solitus, no left SVC',pv:'Normal',atr:'Atrial situs solitus',ven:WORK,av:'AV discordance',va:'VA discordance',pa:'Confluent PA branches',ao:'Right-sided arch, no COA',sh:'Small PFO 3 mm, intact IVS, no PDA'} },
  { dx:'Situs inversus with dextrocardia, DORV, large VSD and pulmonary atresia',
    use:['02','05','08','27','31','44','45','10','12','14','18','46','34','36','41','51'], av:CONC, ao:'RV',
    at:{'27':[1115,235],'36':[1000,718,2],'46':[900,825]}, da:14,
    s:{situs:'Situs inversus',pos:'Dextrocardia',sv:'Atrial situs inversus, single left SVC to RA',pv:'Normal',atr:'Atrial situs inversus',ven:WORK,av:'AV concordance',va:'DORV',pa:'Pulmonary atresia, confluent PA branches',ao:'Right-sided arch, no COA',sh:'Intact IAS, large VSD, small PDA'} },
  { dx:'DORV with large subpulmonic VSD (Taussig-Bing type)',
    use:['01','04','07','27','30','44','45','09','11','13','17','46','49','32','35','38','51'], av:CONC, ao:'RV', pa:'RV',
    at:{'27':[668,235],'35':[738,697,-2],'32':[800,706,1],'49':[930,560],'46':[900,825]}, da:-14,
    s:{situs:'Situs solitus',pos:'Levocardia',sv:'Atrial situs solitus, no left SVC',pv:'Normal',atr:'Atrial situs solitus',ven:WORK,av:'AV concordance',va:'DORV',pa:'Confluent PA branches',ao:'Left-sided arch, no COA',sh:'Small ASD, large subpulmonic VSD, small PDA'} },
  { dx:'Situs inversus with dextrocardia, pulmonary atresia, large VSD and MAPCAs',
    use:['02','05','08','27','31','44','45','10','12','14','18','46','34','36','43'], av:CONC, ao:'LV',
    at:{'27':[1075,215],'36':[850,720,4],'46':[900,830]}, da:9,
    s:{situs:'Situs inversus',pos:'Dextrocardia',sv:'Atrial situs inversus, single left SVC to RA',pv:'Normal',atr:'Atrial situs inversus',ven:WORK,av:'AV concordance',va:'VA concordance',pa:'Pulmonary atresia, confluent PAs',ao:'Right-sided arch, no COA, multiple MAPCAs',sh:'Large VSD, no PDA'} },
  { dx:'Tricuspid atresia with hypoplastic RV, ASD, small VSD, pulmonary atresia and PDA',
    use:['01','04','07','27','30','44','45','09','11','15','17','48','47','34','35','38','51'], alt:{'48':['49']}, av:CONC, ao:'LV',
    at:{'47':[914,721],'35':[1112,736,-6]},
    s:{situs:'Situs solitus',pos:'Levocardia',sv:'Atrial situs solitus, no left SVC',pv:'Normal',atr:'Atrial situs solitus',ven:'Hypoplastic RV',av:'AV concordance, tricuspid atresia',va:'VA concordance',pa:'Pulmonary atresia',ao:'Left-sided arch, no COA',sh:'ASD, small VSD, small PDA'} },
  { dx:'Heterotaxy with polysplenia, interrupted IVC (azygos continuation to left SVC), common atrium, DILV, DORV and pulmonary atresia',
    use:['03','06','28','26','29','44','45','09','11','21','48','34','35','38','51'], show:['07'], alt:{'21':['22']}, opt:[...ORGANS,'27','46','47'], ao:'RV',
    at:{'35':[690,712,-4,.88],'06':[1300,1215]}, da:-14,
    s:{situs:'Situs ambiguous, polysplenia',pos:'Dextrocardia',sv:'Atrial situs solitus, no IVC, dilated azygos vein to left SVC, all hepatic veins to RA',pv:'Normal',atr:'Atrial situs solitus',ven:'Small hypoplastic RV (part of the DILV piece, use one, either side)',av:'DILV',va:'DORV',pa:'Pulmonary atresia, confluent PA branches',ao:'Left-sided arch, no COA',sh:'Large ASD (common atrium), small VSD (already in the DILV piece), large PDA'} },
  { dx:'Atrial situs inversus with AV discordance, mitral atresia, hypoplastic LV, DORV and severe PS',
    use:['01','04','07','27','31','44','45','10','12','13','19','48','33','36','41','51'], av:DISC, ao:'RV', pa:'RV', rel:'d',
    at:{'27':[1075,215],'36':[738,697,2],'04':[1430,1215],'33':[806,706,0],'48':[918,500]}, da:8,
    s:{situs:'Situs solitus',pos:'Levocardia',sv:'Atrial situs inversus, single left SVC to RA',pv:'Normal',atr:'Atrial situs inversus',ven:'Hypoplastic LV, work out the sides from the AV relation',av:'AV discordance, mitral atresia',va:'DORV, d-relation great arteries',pa:'Severe PS, confluent PA branches',ao:'Right-sided arch, no COA',sh:'Moderate ASD secundum 5 mm, no VSD, small PDA'} },
  { dx:'Heterotaxy with unbalanced AVCD (RV dominant), DORV, pulmonary atresia and supracardiac TAPVR to right SVC',
    use:['03','27','28','31','53','10','12','24','48','34','36','41','51'], show:['07'], opt:[...ORGANS,'46','47'], ao:'RV',
    still:['27','28'], at:{'53':[1058,232,0,1.15],'27':[690,240],'28':[1078,215],'36':[942,705,1]}, da:15,
    s:{situs:'Situs ambiguous',pos:'Levocardia',sv:'Atrial situs inversus, bilateral SVC',pv:'Supracardiac TAPVR without obstruction, to right SVC',atr:'Atrial situs inversus',ven:'RV dominant',av:'Unbalanced AVCD',va:'DORV',pa:'Pulmonary atresia, confluent PA branches',ao:'Right-sided arch, no COA',sh:'Large ASD primum, small PDA'} },
  { dx:'Right atrial isomerism with unbalanced AVCD (RV dominant), DORV and infracardiac TAPVR',
    use:['03','27','31','52','09','10','24','32','36','41'], show:['07'], alt:{'52':['53']}, opt:[...ORGANS,'46','47','48','49'], ao:'RV', pa:'RV', rel:'d',
    at:{'27':[668,235],'36':[812,716,2],'32':[915,712,2],'52':[1520,880,0,.88]}, da:10,
    s:{situs:'Situs ambiguous',pos:'Mesocardia',sv:'Single right SVC, IVC drained to left-sided RA',pv:'Infracardiac TAPVR',atr:'Bilateral RA',ven:'RV dominant',av:'Unbalanced AVCD',va:'DORV, d-relation great arteries',pa:'Normal PA',ao:'Right-sided arch, no COA',sh:'No PDA'} },
  { off:true, dx:'Heterotaxy with unbalanced AVCD (RV dominant), pulmonary atresia and supracardiac TAPVR to left SVC',
    use:['03','27','28','30','53','09','11','24','48','34','36','41','51'], show:['07'], alt:{'53':['52']}, opt:[...ORGANS,'46','47'], ao:'RV',
    still:['28'], at:{'28':[1105,215],'36':[942,705,1],'53':[1412,300]}, da:14,
    s:{situs:'Situs ambiguous',pos:'Levocardia',sv:'Atrial situs solitus, bilateral SVC',pv:'Supracardiac TAPVR to left SVC',atr:'Atrial situs solitus',ven:'RV dominant',av:'Unbalanced AVCD',va:'Aorta from RV',pa:'Pulmonary atresia, confluent PA branches',ao:'Right-sided arch, no COA',sh:'Large ASD primum, small PDA'} },
  /* ----- Basic (ต่อท้าย เพื่อให้เลข #quest-n ของ Advanced เดิมไม่เปลี่ยน) ----- */
  { lv:'Basic', ord:3, dx:'PA, VSD, MAPCA, suspected no PDA',
    use:['01','04','07','27','30','44','45','09','11','13','17','46','36','43'], av:CONC, ao:'LV',
    at:{'36':[935,708,-8],'46':[900,830]}, da:12,
    s:{situs:'Situs solitus',pos:'Levocardia',sv:'Normal systemic venous return',pv:'Normal PV return',atr:'Atrial situs solitus',ven:WORK,av:'AV concordance',va:'VA concordance',pa:'Pulmonary atresia, PA branches not seen',ao:'Right-sided arch, multiple collaterals at the aortic arch and descending aorta',sh:'Intact atrial septum, large VSD 8 mm (mainly right to left flow), no PDA'} },
  { lv:'Basic', ord:4, dx:'Dextrocardia, VSD, severe COAT',
    use:['02','05','08','31','44','45','10','12','14','18','46','32','36','42','50'], show:['27'], opt:['27'], av:CONC, ao:'LV', pa:'RV',
    at:{'27':[1075,215],'36':[858,705,-1],'32':[1040,704,-2],'46':[900,830]}, da:10,
    s:{situs:'Situs inversus',pos:'Dextrocardia',sv:'IVC drained to left-sided RA',pv:'Normal',atr:'Atrial situs inversus',ven:WORK,av:'AV concordance',va:'VA concordance',pa:'Normal PA',ao:'Right-sided arch, severe pre-ductal coarctation of aorta',sh:'Intact atrial septum, large VSD 6 mm (bidirectional flow), small PDA 1.5 mm (right to left flow)'} },
  { lv:'Basic', ord:2, dx:'Mirror-image dextrocardia (situs inversus totalis), bilateral SVCs',
    use:['02','05','08','27','28','31','44','45','10','12','14','18','32','35','38'], still:['27'], av:CONC, ao:'LV', pa:'RV',
    at:{'27':[685,215],'35':[858,705,-1],'32':[1040,704,-2]}, da:-14,
    s:{situs:'Situs inversus',pos:'Dextrocardia',sv:'Bilateral SVC (H-type)',pv:'Normal PV return',atr:'Atrial situs inversus',ven:WORK,av:'AV concordance',va:'VA concordance',pa:'Confluent PA',ao:'Left-sided arch, no COA',sh:'Intact atrial and ventricular septum, no PDA'} },
  /* ----- เพิ่มภายหลัง (ต่อท้ายเสมอ) ----- */
  { dx:'Hypoplastic left heart syndrome (mitral atresia, aortic atresia)',
    use:['01','04','07','27','30','44','45','09','11','13','19','48','32','37','38','50'], av:CONC, ao:'LV', pa:'RV',
    at:{'37':[962,716,-6]},
    s:{situs:'Situs solitus',pos:'Levocardia',sv:'Normal',pv:'Normal PV to LA',atr:'Atrial situs solitus',ven:'Hypoplastic LV, intact ventricular septum',av:'AV concordance, mitral atresia',va:'VA concordance',pa:'Confluent PA branches',ao:'Aortic atresia, hypoplastic ascending aorta, left-sided arch',sh:'Large ASD, intact ventricular septum, PDA with right-to-left shunt'} },
  { lv:'Basic', ord:1, dx:'Normal heart',
    use:['01','04','07','27','30','44','45','09','11','13','17','32','35','38'], av:CONC, ao:'LV', pa:'RV',
    at:{'35':[1110,732,-6]},
    s:{situs:'Situs solitus',pos:'Levocardia',sv:'Normal, single right SVC and IVC to RA',pv:'Normal PV to LA',atr:'Atrial situs solitus',ven:WORK,av:'AV concordance',va:'VA concordance',pa:'Normal PA',ao:'Left-sided arch, no COA',sh:'Intact atrial and ventricular septum, no PDA'} },
];
/* ลำดับที่แสดง: Basic ก่อน แล้ว Advanced */
const LEVELS = ['Basic', 'Advanced'];

/* ภาพประกอบหน้า Learn: การ์ดที่ -> icon = ชิ้นที่โชว์บนหัวการ์ด, figs = [คำบรรยาย, ชิ้นที่ใช้, ตำแหน่งเฉพาะภาพ, กรอบซูม x y กว้าง สูง] */
const LEARN = {
  1:{ icon:'01', figs:[
    ['Situs solitus', ['01','04','07'], {'01':[690,1190],'07':[1040,1250],'04':[1240,1200]}],
    ['Situs inversus', ['02','05','08'], {'02':[1110,1190],'08':[760,1250],'05':[560,1200]}],
    ['Right isomerism: midline liver, no spleen', ['03','07'], {'07':[900,1268,0,.85]}],
    ['Left isomerism: midline liver, multiple spleens', ['03','06','07'], {'07':[900,1268,0,.85],'06':[1300,1215]}]] },
  2:{ icon:'30', figs:[
    ['Usual: right SVC and IVC to the RA', ['27','30','09','11']],
    ['IVC and SVC to a left-sided RA', ['28','31','10','12']],
    ['Bilateral SVC', ['27','28','30','09','11']],
    ['Interrupted IVC with azygos continuation, hepatic veins to the RA', ['27','25','29','09','11']]] },
  3:{ icon:'45', figs:[
    ['Normal: the left veins enter the LA, the right veins pass behind the RA to reach it', ['44','45','09','11']],
    ['Supracardiac TAPVR to a left SVC', ['53','27','28','09','11'], {'53':[1412,300]}],
    ['Infracardiac TAPVR to the IVC', ['52','30','09','11'], {'52':[768,900]}]] },
  4:{ icon:'09', figs:[
    ['Atrial situs solitus', ['09','11']],
    ['Atrial situs inversus', ['12','10']],
    ['Right atrial isomerism', ['09','10']],
    ['Left atrial isomerism', ['12','11']],
    ['Large ASD', ['09','11','48']],
    ['Small ASD or PFO', ['09','11','49']]] },
  5:{ icon:'13', figs:[
    ['Morphologic RV: coarse trabeculations, moderator band', ['13']],
    ['Morphologic LV: smooth septal surface', ['17']],
    ['VSD', ['13','17','46']],
    ['Hypoplastic LV, dominant RV', ['13','19']]] },
  6:{ icon:'23', figs:[
    ['AV concordance', ['09','11','13','17']],
    ['AV discordance', ['09','11','18','14']],
    ['DILV', ['09','11','21']],
    ['Absent right AV connection (tricuspid atresia)', ['09','11','15','17']],
    ['Absent left AV connection (mitral atresia), hypoplastic LV', ['09','11','13','19']],
    ['Balanced AVCD', ['09','11','23']],
    ['Unbalanced AVCD, RV dominant', ['09','11','24']]] },
  7:{ icon:'35', figs:[
    ['VA concordance', ['09','11','13','17','32','35','38'], {'35':[1070,716,-6]}],
    ['VA discordance', ['09','11','13','17','32','35','38'], {'35':[738,697,-2],'32':[1000,706,2]}],
    ['DORV with VSD', ['09','11','13','17','46','32','35','38'], {'35':[715,697,-2],'32':[812,706,1]}]] },
  8:{ icon:'32', figs:[
    ['Normal MPA, confluent branches', ['32']],
    ['Pulmonary stenosis', ['33']],
    ['Pulmonary atresia, confluent branches', ['34']],
    ['PDA supplying the branch PAs', ['34','35','38','51'], {'34':[890,322]}],
    ['MAPCAs from the descending aorta', ['35','40']]] },
  9:{ icon:'36', figs:[
    ['Left aortic arch', ['35','38']],
    ['Right aortic arch', ['36','41']],
    ['Hypoplastic ascending aorta', ['37','38']],
    ['Coarctation of the aorta (close-up)', ['35','39'], {}, [850,20,400,329]],
    ['MAPCAs', ['35','40']]] },
  10:{ icon:'46', figs:[
    ['ASD', ['09','11','13','17','48']],
    ['Small ASD or PFO', ['09','11','13','17','49']],
    ['VSD', ['09','11','13','17','46']],
    ['PDA', ['32','35','38','51'], {'32':[795,752,6]}]] },
};
