/* Plain-text analysis, shared by the offline UI and Node tests. */
const BriefEngine = (() => {
  const classifier=typeof module==='undefined'?ScopeModel:require('./scope-model.js');
  const fields = {
    project:['Project type','What would you like us to build?'],
    pages:['Pages','Which pages should the first release include?'],
    features:['Features','What should visitors be able to do at launch?'],
    timing:['Launch date','What date should the project go live, and is it fixed?'],
    budget:['Budget','What budget or spending limit should we plan for?'],
    photos:['Images','Who will provide the photos and other images?'],
    copy:['Website copy','Who will write and supply the text?'],
    content:['Content owner','Who will supply the text and images, and when?'],
    approval:['Acceptance criteria','What must work for you to approve the finished project?'],
    style:['Visual style','Could you share a design example or describe the style you prefer?'],
    bookingFlow:['Booking details','What should happen after a guest requests a booking?'],
    formFields:['Form details','Which fields should the form collect, and where should submissions go?']
  };
  const features=[
    ['wishlist','Wishlist',/\bwish[- ]?lists?\b/gi],
    ['stock_alerts','Stock alerts',/\b(?:back[- ]in[- ]stock|stock|inventory) (?:notifications?|alerts?)\b/gi],
    ['dark_mode','Dark mode',/\bdark (?:mode|theme)(?: toggle)?\b/gi],
    ['sms','SMS reminders',/\b(?:SMS|text message) (?:reminders?|notifications?)\b/gi],
    ['invoice_generator','Invoice generator',/\binvoice (?:generator|generation|builder)\b/gi],
    ['refund_tracker','Refund tracker',/\brefund (?:tracker|tracking)\b/gi],
    ['recurring_donations','Recurring donations',/\b(?:recurring|monthly) donations?\b/gi],
    ['booking','Online booking',/\b(?:(?:online|table|appointment|hotel) )?(?:booking|reservation)s?(?: (?:system|form|feature))?\b|\b(?:book|reserve) (?:a |an )?(?:table|appointment)\b/gi],
    ['form','Contact form',/\b(?:conta?ct|enquiry|inquiry|lead|registration) forms?\b/gi],
    ['gallery','Gallery',/\b(?:(?:image|photo|product) )?galler(?:y|ies)\b/gi],
    ['payments','Payments',/\b(?:(?:online|card|digital) )?payme?nt(?:s| gateway| processing)?\b|\b(?:stripe|razorpay|paypal)\b/gi],
    ['checkout','Checkout',/\bcheck[- ]?out\b/gi],
    ['orders','Online orders',/\bonline order(?:ing|s)?\b/gi],
    ['menu','Menu',/\b(?:digital |online |restaurant )?menu(?: page)?\b/gi],
    ['blog','Blog',/\bblog(?:ging)?(?: section)?\b/gi],
    ['login','User login',/\b(?:user |customer )?(?:login|log[- ]in|sign[- ]in|authentication|user accounts?)\b/gi],
    ['search','Search',/\bsearch(?! engine optimi)(?: bar| feature| functionality)?\b/gi],
    ['cart','Shopping cart',/\b(?:shopping )?cart\b/gi],
    ['seo','SEO',/\b(?:SEO|search engine optimi[sz]ation)\b/gi],
    ['mobile','Mobile layout',/\b(?:mobile[- ]friendly|responsive|mobile[- ]first)(?: design| layout)?\b/gi],
    ['chat','Chat',/\b(?:(?:live )?chat|chatbot|WhatsApp(?: chat| integration)?)\b/gi],
    ['admin','Admin dashboard',/\badmin (?:panel|dashboard)\b/gi],
    ['newsletter','Newsletter',/\bnewsletter(?: sign[- ]?up)?\b/gi],
    ['map','Map',/\b(?:Google Maps|(?:location |interactive )?map)\b/gi],
    ['reviews','Reviews',/\b(?:testimonials|customer reviews)\b/gi],
    ['filters','Filtering',/\b(?:faceted (?:navigation|search)|advanced filters?|filtering)\b/gi],
    ['localisation','Languages',/\b(?:multilingual(?: locali[sz]ation| support)?|multi-language support|locali[sz]ation)\b/gi],
    ['access','Access control',/\b(?:role[- ]based access control|RBAC)\b/gi],
    ['accessibility','Accessibility',/\b(?:WCAG(?: \d(?:\.\d)?)?(?: A{1,3})?(?: complian(?:t|ce))?|accessibility support)\b/gi],
    ['onboarding','Onboarding',/\b(?:user )?onboarding(?: experience)?\b/gi],
    ['performance','Performance',/\b(?:load(?:s|ing)?|render(?:s|ing)?) (?:within|in|under|in less than) [\w.]+ (?:milliseconds?|ms|s|seconds?)(?: on \w+)?\b/gi],
    ['sso','Single sign-on',/\b(?:SSO|single sign[- ]on)\b/gi],
    ['crm','Customer relationship management',/\b(?:CRM|customer relationship management)(?: integration)?\b/gi],
    ['gift','Gift wrapping',/\b(?:custom )?gift[- ]wrapping(?: selector| option)?\b/gi],
    ['catalogue','Product catalogue',/\bproduct (?:listing|catalogue|catalog)s?\b/gi]
  ];
  const order=['project','pages','features','bookingFlow','formFields','timing','budget','content','photos','copy','approval','style'];
  const topicName=title=>title==='Gallery'?'a gallery':title==='Contact form'?'a contact form':title.toLowerCase();
  const quote=s=>'“'+s+'”';

  // Keep all spans in original UTF-16 offsets, including when boundaries are refined.
  function* clauses(text){
    const sentence=/(?:[^\n.!?;।]|\.(?=\d)|(?<=\bRs)\.(?=\s*\d))+/gi;
    const boundary=/\s*(?:,\s*)?\b(?:but|however|whereas|(?<!not )(?<!has )(?<!have )(?<!had )yet(?!\s+to\b)|lekin|magar)\b\s*|,?\s+plus\s+(?!\d|tax|gst|vat|fees)|(?:,\s*|\s+and\s+)(?=(?:(?:an? |the )?[\w-]+(?: [\w-]+)? in phase\b|we\b|you\b|i\b|our budget|budget|want (?:to|a|an|the)\b|need (?:to|a|an|the)\b|(?:online )?[\w-]+ (?:bilkul |nahi|nahin)|launch|deadline|(?!as is\b)(?:an? |the )?[\w-]+(?: [\w-]+)? (?:is|will be|belongs in|for (?:phase|version|release)|in (?:version|release)|later|after launch)\b|(?:please )?(?:defer|postpone|ditch|drop|scrap|add|include|exclude|build|create|remove|omit|skip|avoid|refrain|do not|no\b|maybe|possibly|perhaps|optionally|without|never)\b))/gi;
    for(const part of text.matchAll(sentence)){
      let offset=0;
      for(const cut of [...part[0].matchAll(boundary),{index:part[0].length,0:''}]){
        const raw=part[0].slice(offset,cut.index), line=raw.trim();
        if(cut[0]&&/^(?:after (?:the )?launch|post[- ]launch|in phase|with sufficient|if|unless|provided|subject to|once|only if|pending|agar)\b/i.test(line))continue;
        if(line)yield {line,base:part.index+offset+raw.indexOf(line),query:text[part.index+part[0].length]==='?'};
        offset=cut.index+cut[0].length;
      }
    }
  }
  const historical=/\b(?:previous(?:ly)?|formerly|old|legacy (?:platform|site|system|website|app) (?:had|included|offered|used)|used to|last year|already (?:have|has|had|got|exists?)|we paid|existing .+ had)\b/i;
  const conditional=/\b(?:if|unless|provided (?!by\b)(?:that|we|the|our|a|you|they|it|funding)|with (?:enough|sufficient) (?:funding|budget|time)|contingent (?:on|upon)|subject to|pending|conditional on|depending on|once .+ approv\w*|requires? approval|only after|agar)\b/i;
  const uncertain=/\b(?:(?:(?:has|have|had|is|are) )?yet to (?:decide|approve|authori[sz]e|green[- ]?light|confirm|clear|agree|sign off|commit|vote|settle)|awaiting (?:an? |the |our |their )?(?:final )?(?:decision|clearance|verdict|approval|confirmation|consent|sign[- ]?off|vote|funding|authori[sz]ation)|(?:merely|only|just) (?:an? )?(?:proposal|idea|suggestion|possibility)|tentative(?:ly)?|provisional(?:ly)?|in limbo|funds permitting|under consideration|cannot commit to|can[’\x27]t commit to|might|maybe|may(?!\s+\d)|possibly|optional(?:ly)?|preferably|perhaps|undecided|consider(?:ing)?|could (?:add|use|include)|not sure|unsure|would be nice|ideally|(?<!no )later|phase (?:two|three|[2-9])|future|example|reference|instead of|not only|not yet|undecided|shayad)\b/i;
  const negation=/\b(?:ditch|scrap|no|without|not|never|exclude|remove|avoid|skip|omit|excluding|don['’]t|doesn['’]t|won['’]t|cannot|can['’]t|refrain from|dispense with|leave out|forgo|forego|drop|neither|reject|prohibit|forbid|nahi+n?|nahin|mat)\b|नहीं|मत\s/i;
  const prohibited=/^(?:\s+(?:is|are|will be|must be|should be|has been|shall be|to be|strictly|expressly|explicitly|absolutely|bilkul|ki|zaroorat|zarurat|ko))*\s*(?:avoided|left out|skipped|removed|excluded|prohibited|unnecessary|forbidden|banned|disallowed|omitted|mat lagana|off limits|not (?:needed|required|wanted|allowed|included|permitted)|outside (?:the |our |this )?scope|out(?:side)? of scope|beyond (?:the )?(?:remit|scope)|nahi+n?|nahin|नहीं|मत\s)/i;
  const doubleNegative=/\b(?:under no circumstances|do not|don['’]t|never|must not|cannot)\s+(?:omit|exclude|remove|skip|leave out|forget)\b/i;
  const alternatives=/\b(?:or|either|whichever|choose (?:one|between)|pick (?:one|between)|one of (?:the following|these)|otherwise(?! stick to))\b/i;
  const deferred=/\b(?:v[2-9]\d*|(?:version|release|phase|stage|sprint) (?:two|three|four|five|[2-9]\d*|1\d+)|next (?:phase|version|sprint)|baad mein|postponed|postpone|deferred|defer|after (?:the )?launch|post[- ]launch|phase (?:two|three|[2-9])|next release|later version|future release|subsequent release|at a later stage)\b/i;
  const rejection=/\b(?:decided against|ruled out|voted against|off the table|out of the question|no longer want|opted against)\b/i;
  // Approval, pricing and discussion can mention a feature without authorising it.
  const unapproved=/\b(?:(?:has|have|had|is|are|was|were)(?:n['’]t| not) (?:yet )?(?:been )?(?:cleared|approved|authori[sz]ed|agreed|accepted|confirmed|signed off|greenlit)|too (?:early|soon) to (?:promise|approve|order|commit|decide|confirm))\b/i;
  const priceEnquiry=/\b(?:(?:pricing|estimating|costing) (?:for |out |up )?(?:the |an? |our )?.{1,70}\b(?:before|only|first|is all|for now)|(?:only|just) (?:need|want|requesting) (?:a |an )?(?:price|pricing|quote|estimate)|(?:quote|estimate) (?:only|needed before))\b/i;
  const speculative=/\b(?:got (?:a |an )?(?:mention|suggestion)|merely mentioned|tentative interest|(?:just |only )?a (?:wish(?![- ]list)|backup plan|fallback plan|contingency plan|talking point)|test(?:ing)? the waters|tempted (?:by|to)|slipped (?:off|from) .{0,36}(?:schedule|rollout|release|plan))\b/i;
  const needsDecision=line=>unapproved.test(line)||priceEnquiry.test(line)||speculative.test(line);
  function intent(line,start,end,query,feature=false){
    const prefix=line.slice(0,start).split(/\bplus\b/i).pop();
    const suffix=line.slice(end).split(/[,;]|\b(?:and|with|without|plus)\b/i)[0];
    const reverse=doubleNegative.test(prefix);
    const negative=(!reverse&&/\bleave\s+(?:(?:a|the|our) )?$/i.test(prefix)&&/^\s+out\b/i.test(suffix))||(!reverse&&negation.test(prefix))||prohibited.test(suffix);
    if(historical.test(line)||/\b(?:existing|currently have)\b/i.test(prefix))return 'context';
    if(conditional.test(line)||/\b(?:only once|once (?:the|our|we|they)|dependent (?:on|upon))\b/i.test(line))return 'conditional';
    if(query||/\b(?:no objection|no objections|no problem with|not (?:yet )?(?:ruled out|off the table)|ne voulons pas|not (?:a )?priority)\b/i.test(line))return 'unclear';
    if(feature&&needsDecision(line))return 'unclear';
    if(deferred.test(line)||/\b(?:later on|later|next year|can wait)\b/i.test(line))return 'later';
    if(rejection.test(line)&&!uncertain.test(line))return 'no';
    if(query||uncertain.test(line)||/\b(?:not prohibited|not forbidden|not excluded|not impossible|not mandatory)\b/i.test(line))return 'unclear';
    if(alternatives.test(line)&&!negation.test(line))return 'choice';
    if(negative)return 'no';
    if(feature&&/^\s+is fine\b/i.test(suffix))return 'unclear';
    if(feature&&!negation.test(line)&&/^(?:otherwise stick to (?:the )?|(?:our |the )?replacement needs (?:an? )?|(?:please )?(?:set up|implement|enable) (?:an? |the )?)$/i.test(prefix)&&/^(?: only)?$/i.test(suffix.trimEnd()))return 'yes';
    if(/\b(?:forbidden|forbid|prohibited|disallowed|unwanted|removed|avoid(?:ed)?|excluded|omitted|reject(?:ed)?|not required|not allowed|no longer)\b/i.test(line))return 'unclear';
    if(/[\u0900-\u097F]/.test(line)||/\b(?:nahi+n?|nahin|mat|नहीं)\b/i.test(line))return 'unclear';
    // The learned signal can only withhold an otherwise positive feature.
    // Unknown features still go through the unmatched-wording review.
    if(feature&&!reverse){
      // A negative qualifier about a second feature must not veto the first.
      const tail=line.slice(end,end+100).split(/\bwithout (?:requiring |mandatory |an? )/i)[0];
      const masked=line.slice(Math.max(0,start-120),start)+' item '+tail;
      // Explicit release instructions follow all the checks for uncertainty above.
      if(/^(?:please )?put (?:the |an? )?item (?:in|into) (?:the |our |this )?(?:initial |current |first )?(?:release|build|delivery|rollout)(?: going out (?:today|tomorrow|this week))?\s*$/i.test(masked.trim().replace(/\s+/g,' ')))return 'yes';
      if(classifier.score(masked)>=0.59)return 'review';
    }
    return 'yes';
  }

  // Compare actual calendar components, never JavaScript's rollover date.
  const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const month='(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
  const day='\\d{1,2}(?:st|nd|rd|th)?';
  const dates=new RegExp('\\b(?:'+day+'\\s+'+month+',?\\s+\\d{4}|'+month+'\\s+'+day+',?\\s+\\d{4}|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4})\\b','gi');
  function dateKey(raw){
    if(/^\d{1,2}[/-]/.test(raw))return null;
    let y,m,d;
    if(raw.includes('-'))[y,m,d]=raw.split('-').map(Number);
    else {
      const [a,b,c]=raw.toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g,'$1').replace(',','').split(/\s+/);
      y=Number(c);m=1+months.indexOf((isNaN(a)?a:b).slice(0,3));d=Number(isNaN(a)?b:a);
    }
    const dt=new Date(Date.UTC(y,m-1,d));
    return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d?dt.toISOString().slice(0,10):null;
  }
  const currency='(?:₹|\\$|€|£|INR\\b|USD\\b|Rs\\.?)';
  const amount='(?:'+currency+'\\s*)?\\d+(?:,\\d+)*(?:\\.\\d+)?(?:\\s*(?:thousands?|lakhs?|lacs?|crores?|millions?|billion[s]?|cr|k|m)\\b)?(?:\\s*(?:INR|USD|rupees?|dollars?)\\b)?';
  const money=new RegExp('(?:up to |under |maximum |at most |less than |around |about |between |(?:must |should )?not exceed |no more than |at least |over )?'+amount+'(?:\\s*(?:to|[-–—]|and)\\s*'+amount+')?','gi');
  const currencyMark=/[₹$€£]|\b(?:INR|USD|Rs\.?|rupees?|dollars?)\b/i;
  const budgetCue=/\b(?:budget|spend|spending limit|spending cap|price ceiling|project (?:fee|cost|price)|our limit|cap(?:ped)? at|can pay|quote for)\b/i;
  const unrelatedPrice=/\b(?:tickets?|each|per (?:item|person|month|day|hour|ticket)|deposit|invoice|monthly|annual|salary|already paid|paid|last year|previous|old|unit price)\b/i;
  function questionableRange(raw){
    const parts=raw.replace(/^up to /i,'').split(/\s*(?:\bto\b|\band\b|[-–—])\s*/i);
    if(parts.length!==2)return false;
    const values=parts.map(x=>amountKey(x));
    const marks=values.map(x=>x.match(/[₹$€£]/)?.[0]);
    if(marks[0]&&marks[1]&&marks[0]!==marks[1])return true;
    const [a,b]=values.map(x=>Number(x.match(/\d+(?:\.\d+)?/)?.[0]));
    return !Number.isFinite(a+b)||a>b;
  }
  function amountKey(raw){
    return raw.toLowerCase().replace(/inr|rs\.?|rupees?/g,'₹').replace(/usd|dollars?/g,'$').replace(/[\s,]/g,'')
      .replace(/(\d+(?:\.\d+)?)(thousands?|lakhs?|lacs?|crores?|millions?|billions?|cr|k|m)/g,(_,v,u)=>String(Number(v)*({t:1e3,k:1e3,l:1e5,c:1e7,m:1e6,b:1e9})[u[0]]));
  }
  // Parse currency words in the source rather than trusting a number invented in a summary.
  const small=Object.fromEntries('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((n,i)=>[n,i]));
  const tens=Object.fromEntries('twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').map((n,i)=>[n,(i+2)*10]));
  const scales={thousand:1000,lakh:100000,lac:100000,million:1000000,crore:10000000,billion:1000000000};
  function wordNumber(words){
    let total=0, group=0, previous='',limit=Infinity, hundred=false;
    for(const w of words){
      if(w==='and'){
        if(previous!=='hundred'&&previous!=='scale')return null;
        previous='and';
      }else if(Object.hasOwn(small,w)){
        if(previous==='unit'||(previous==='tens'&&(small[w]>9||small[w]===0)))return null;
        group+=small[w]; previous='unit';
      }else if(Object.hasOwn(tens,w)){
        if(previous==='unit'||previous==='tens')return null;
        group+=tens[w];previous='tens';
      }else if(w==='hundred'){
        if(hundred||group<1||group>9||previous!=='unit')return null;
        group*=100;hundred=true;previous='hundred';
      }else{
        const unit=scales[w.replace(/s$/,'')];
        if(!unit||unit>=limit||!group||previous==='and')return null;
        total+=group*unit;limit=unit;group=0;previous='scale';hundred=false;
      }
    }
    return previous&&previous!=='and'&&Number.isSafeInteger(total+group)?total+group:null;
  }
  // Only translate number terms inside an explicit rupee statement, not ordinary verbs.
  function currencyWords(line){
    if(!/₹|\b(?:inr|rs|rupees?|rupay[ae]|rupaiye|rupye|rupay|rupiya)\b|रुपये|रुपए|रुपया/i.test(line))return line;
    const units={
      'बजट':'budget','रुपये':'rupees','रुपया':'rupees','रुपए':'rupees','हज़ार':'thousand','हजार':'thousand',
      'लाख':'lakh','करोड़':'crore','करोड':'crore','सौ':'hundred','एक':'one','दो':'two','तीन':'three','चार':'four',
      'पांच':'five','पाँच':'five','छह':'six','सात':'seven','आठ':'eight','नौ':'nine','दस':'ten','बीस':'twenty',
      'पच्चीस':'twenty five','तीस':'thirty','चालीस':'forty','पचास':'fifty','साठ':'sixty','सत्तर':'seventy',
      'अस्सी':'eighty','नब्बे':'ninety','अधिकतम':'maximum','लगभग':'about','नहीं':'not',
      rupaye:'rupees',rupaiye:'rupees',rupaya:'rupees',rupye:'rupees',rupay:'rupees',rupiya:'rupees',
      lakh:'lakh',laakh:'lakh',karod:'crore',crore:'crore',hazar:'thousand',hazaar:'thousand',hajaar:'thousand',hajar:'thousand',sau:'hundred',
      ek:'one',teen:'three',char:'four',chaar:'four',paanch:'five',panch:'five',saat:'seven',aath:'eight',nau:'nine',
      das:'ten',bees:'twenty',pachis:'twenty five',pachchis:'twenty five',tees:'thirty',chalis:'forty',
      pachaas:'fifty',pachas:'fifty',assi:'eighty',nabbe:'ninety',lagbhag:'about',nahi:'not'
    };
    const s=line.toLowerCase().replace(/\bdo(?=\s+(?:sau|laakh|lakh|crore|karod|hazaar|hazar|hajar|hajaar|rupaye|rupye)\b)/g,'two');
    const tokens=s.replace(/[a-z]+|[\u0900-\u097f]+/gu,x=>Object.hasOwn(units,x)?units[x]:x);
    // Do not convert a partial phrase containing an unsupported numeral.
    if(/(?:\b(?:and|aur)\s+)?(?:[a-z]+|[\u0900-\u097f]+)\s+(?:thousand|lakh|crore|hundred|rupees)\b/iu.test(tokens)){
      const pieces=tokens.split(/\s+/);
      for(let i=1;i<pieces.length;i++){
        if(!/^(?:thousand|lakh|crore|hundred|rupees)\b/.test(pieces[i]))continue;
        const prev=pieces[i-1];
        if(!Object.hasOwn(small,prev)&&!Object.hasOwn(tens,prev)&&!Object.hasOwn(scales,prev)&&
          !/^(?:hundred|[a-z]+-[a-z]+|budget|is|in|of|rs|[₹0-9].*)$/.test(prev)&&!Object.hasOwn(scales,prev.replace(/s$/,'')))return '';
      }
    }
    return tokens;
  }
  function writtenBudget(line,reply=false){
    const original=line;
    if(/\d/.test(line))return null;
    if(!reply&&!budgetCue.test(line)&&!line.includes('बजट')&&!/price ceiling|allocation|spending cap|can afford|not exceed/i.test(line))return null;
    line=currencyWords(line);
    if(!line)return {value:original,open:true};
    
    if(unrelatedPrice.test(line))return null;
    const currency=[[/₹|\b(?:rupees?|inr|rs)\b/i,'₹'],[/\$|\b(?:dollars?|usd)\b/i,'$'],[/€|\beuros?\b/i,'€'],[/£|\bpounds?\b/i,'£']].filter(([re])=>re.test(line));
    const words=line.toLowerCase().match(/[a-z]+/g)||[];
    let runs=[],run=[];
    function flush(){
      if(run.length){
        if(run.at(-1)==='and')run.pop();
        if(run.length)runs.push(run);
        run=[];
      }
    }
    for(const token of words){
      if(Object.hasOwn(small,token)||Object.hasOwn(tens,token)||Object.hasOwn(scales,token.replace(/s$/,''))||token==='hundred'||(token==='and'&&run.length))run.push(token);
      else flush();
    }
    flush();
    if(!runs.length||(!currency.length&&!runs.some(a=>a.length>1)))return null;
    const open={value:original,open:true};
    if(/\b(?:a|one) and a half\b|\b(?:billion|million|crore|lakh|thousand)\s*(?:-|–|—)\s*[a-z]+/i.test(line))return open;
    if(currency.length!==1||/\b(?:approx\w*|around|about|nearly|plus|minus|negative|gst|tax|vat|per|each|excluding|including|or|half|quarter|point|tentative|maybe|not(?! exceed)|unconfirmed|paise|cents?|previous|tentatively|roughly|could|might|subject to|depends|pending|less than|more than|under|over|below|above)\b/i.test(line.replace(/\bno more than\b/gi,'')))return open;
    const sym=currency[0][1];
    const fmt=n=>sym+n.toLocaleString(sym==='₹'?'en-IN':'en-US');
    const isRange=/\bbetween\b|\bfrom\b.+\bto\b|\bto\b/i.test(line);
    if(/\bbetween\b/i.test(line)&&runs.length===1){
      const i=runs[0].lastIndexOf('and');
      if(i>0)runs=[runs[0].slice(0,i),runs[0].slice(i+1)];
    }
    const amounts=runs.map(wordNumber);
    if(amounts.includes(null))return open;
    if(amounts.length===2&&isRange){
      if(amounts[0]>=amounts[1]||amounts[0]<100&&amounts[1]>=1000)return open;
      return {value:amounts.map(fmt).join(' – '),open:false};
    }
    if(amounts.length!==1||/\bbetween\b/i.test(line))return open;
    const high=/\b(?:maximum|max|up to|at most|cannot exceed|(?:must |should )?not exceed|no more than|ceiling|cap(?:ped)?|limit)\b/i.test(line);
    const low=/\b(?:minimum|min|at least|no less than)\b/i.test(line);
    if(high&&low)return open;
    return {value:(high?'Up to ':low?'At least ':'')+fmt(amounts[0]),open:false};
  }
  const countWords='zero one two three four five six seven eight nine ten'.split(' ');
  const qty='(?:\\d{1,3}|'+countWords.join('|')+'|single)';
  const pagePattern=new RegExp('\\b('+qty+'(?:\\s*(?:[-–—]|to)\\s*'+qty+')?|a few|several|multiple)[ -]pages?\\b|\\bpages?\\s*[:–-]|\\bhome\\s*,\\s*about\\b|\\b(?:home|contact|about|product|services|donation|pricing) page\\b','i');
  const vagueStyle=/\b(?:modern|simple|clean|minimal(?:ist)?|professional|attractive|beautiful|sleek|stylish|premium|elegant|sophisticated|understated|intuitive|frictionless|user[- ]friendly|fast|affordable|cheap|budget[- ]friendly|inexpensive|low[- ]cost)\b/gi;
  function analyse(text,asOf=new Date().toLocaleDateString('sv-SE')){
    if(!text.trim()||text.length>5000)throw Error('Enter a request between 1 and 5,000 characters.');
    const records=new Map();
    let site=false,hasFeature=false,unknown=0;
    function add(id,title,status,value,sp,options={}){
      const row={id,title,status,value,spans:[sp],task:false,kind:'detail',stance:'',
        q:fields[id]?.[1]||'What should we agree for '+title.toLowerCase()+'?',...options};
      const prior=records.get(id);
      if(!prior){records.set(id,row);return;}
      if(prior.spans.length<40)prior.spans.push(sp);
      const contradict=prior.stance&&row.stance&&prior.stance!==row.stance;
      const different=['timing','budget','pages','photos','copy','content'].includes(id)
        &&prior.status==='Confirmed'&&status==='Confirmed'
        &&(prior.key||prior.value.toLowerCase())!==(row.key||value.toLowerCase());
      if(contradict||different||prior.conflict){
        Object.assign(prior,{conflict:true,status:'Unclear',value:'Conflicting instructions',task:false,stance:'',reason:'',
          q:row.kind==='feature'?'Should we include '+topicName(title)+' in this project?':'Which '+title.toLowerCase()+' should we use? Please confirm the final requirement.'});
      }else if((prior.vague||row.vague)&&status!==prior.status){
        if(prior.vague)Object.assign(prior,row,{spans:prior.spans,vague:false});
      }else if(status==='Unclear'||prior.status==='Unclear'){
        if(status==='Unclear')Object.assign(prior,{q:row.q,reason:row.reason});
        Object.assign(prior,{status:'Unclear',task:false});
      }
    }
    let previousFeatures=[],recent=[];
    for(const {line,base,query} of clauses(text)){
      const span=(a,b)=>({start:base+a,end:base+b,text:line.slice(a,b)});
      const whole=span(0,line.length);
      const priorFeatures=previousFeatures;
      previousFeatures=[];
      const pair=priorFeatures.length===2?priorFeatures:recent;
      const ref=/^(?:(?:drop|remove|ditch|omit|exclude|defer) (?:the )?(former|latter)|(?:the )?(former|latter) (?:is |will be )?(?:optional|unnecessary|not required|excluded|deferred|for later))\b/i.exec(line);
      const cancel=/\b(?:no longer (?:want|need)|(?:drop|remove|cancel|scrap|forget)) (?:that|it|one|this)\b/i.test(line);
      const last=recent.at(-1);
      const target=ref&&pair.length===2?pair[(ref[1]||ref[2]).toLowerCase()==='former'?0:1]:cancel&&priorFeatures.length===1?priorFeatures[0]:cancel&&/^no longer/i.test(line)&&last&&recent.length===1?last:null;
      if(target&&records.has(target.id)){
        const row=records.get(target.id);
        Object.assign(row,{task:false,status:'Unclear',stance:'',conflict:true,value:'Revised instructions',reason:'',
          q:'Should the first release include '+topicName(row.title)+'?'});
        row.spans.push(whole);
        if(!features.some(([, ,re])=>line.match(re)))continue;
      }
      const covered=[];
      const matchSpan=m=>{
        const sp=span(m.index,m.index+m[0].length);
        covered.push(sp);return sp;
      };
      const tentative=uncertain.test(line)||conditional.test(line)||query;
      const detail=(id,sp,open=false,opts={})=>{
        const pending=open||tentative;
        add(id,fields[id][0],pending?'Unclear':'Confirmed',sp.text,sp,{...opts,task:!!opts.task&&!pending});
        covered.push(sp);
      };
      const flag=(sp,title='Review wording',q='')=>{
        if(unknown>=20)return;
        add('other'+unknown++,title,'Unclear',sp.text,sp,{q:q||'What should we agree about '+quote(sp.text.slice(0,90))+'?'});
        covered.push(sp);
      };
      const approval=/\b(?:done when|finished when|approved (?:if|when)|complete when|acceptance criteria|sign[- ]?off when|success means)\b/i.test(line);
      if(approval)detail('approval',whole);
      const owner=/\b(?:comes? from|provides?|sends?|suppl(?:y|ies)|writes?|shares?|delivers?|creates?|gives?|prepares?|handles?|responsible for|provided by|supplied by)\b/i.test(line)
        &&/\b(?:i|us|we|you|our team|client|designer|developer|they|my team|agency)\b/i.test(line)
        &&/\b(?:photos?|images?|pictures?|graphics|copy|text|writing|descriptions?|content|assets|materials)\b/i.test(line);
      if(owner){
        const image=/\b(?:photos?|images?|pictures?|graphics)\b/i.test(line);
        const copy=/\b(?:copy|text|writing|descriptions?)\b/i.test(line);
        if(image)detail('photos',whole,negation.test(line));
        if(copy)detail('copy',whole,negation.test(line));
        if(!image&&!copy)detail('content',whole,negation.test(line));
      }
      const project=/\b(?:(?:restaurant|portfolio|business|bakery|e-commerce|ecommerce|studio|company|photography|personal|school|hotel|travel|agency) )?(?:web ?site|site|landing page|web app(?:lication)?|web portal|mobile app(?:lication)?|online store|shop|storefront|portfolio|logo|brochure|branding|poster|flyer|application|app)\b/gi;
      for(const m of line.matchAll(project)){
        if(approval)break;
        if(/\bpages?\s*[:–-]/i.test(line.slice(0,m.index)))continue;
        const end=m.index+m[0].length;
        const suffix=/^ for (?:my|our|the|a|an) (?:restaurant|business|bakery|studio|shop|hotel|company|school|agency|store|café|cafe)\b/i.exec(line.slice(end));
        const sp=span(m.index,end+(suffix?.[0].length||0));
        if(covered.some(c=>c.start<=sp.start&&c.end>=sp.end)&&!owner)continue;
        covered.push(sp);
        // A passing reference to the site's deadline is not a second project.
        if(/^(?:the|our|this)\s+$/i.test(line.slice(0,m.index))&&/^\s+(?:(?:must|will|shall|should)\s+)?(?:launch|go live|be ready|be delivered)\b/i.test(line.slice(end)))continue;
        const choiceAfter=/^\s+with (?:either\b|.+\bor\b|(?:an? )?optional\b|.+\b(?:in|for) (?:phase|release|version)\b|.+\b(?:later|after launch)\b|.+\bonly if\b)/i.test(line.slice(end));
        const state=intent(choiceAfter?line.slice(0,end):line,m.index,end,query);
        if(state==='context'||/\b(?:for|on|of|to) (?:the |our |my |this )?(?:existing )?$/i.test(line.slice(0,m.index))&&/\b(?:add|include|change|update|provide|supply|send|write)\b/i.test(line))continue;
        site ||= /site|landing|store|shop|portfolio|portal/i.test(m[0]);
        const weak=state!=='yes'||/\b(?:like|such as)\b/i.test(line.slice(0,m.index));
        const id=records.has('project')&&records.get('project').value.toLowerCase()!==sp.text.toLowerCase()
          ?'project_'+m[0].toLowerCase().replace(/\W/g,'_'):'project';
        add(id,'Project type',weak?'Unclear':'Confirmed',sp.text,weak?whole:sp,{task:!weak,kind:'project',q:fields.project[1]});
      }
      const pages=pagePattern.exec(line);
      if(pages&&!approval&&!historical.test(line)){
        site=true;
        const rest=line.slice(pages.index+pages[0].length);
        const list=/^\s*(?:[:–-]|including\b|home\b)/i.test(rest)||/home\s*,|[:–]/i.test(pages[0]);
        const end=list?pages.index+line.slice(pages.index).split(/\s+(?:with|by|and also|plus)\s+/i)[0].length:pages.index+pages[0].length;
        const sp=span(pages.index,end),label=pages[1]?.toLowerCase();
        const total=label==='single'?1:Number(label)||countWords.indexOf(label);
        const names=sp.text.replace(/^.*?pages?\s*(?:including|[:–-])?\s*/i,'').split(/,|\band\b|&/i).filter(x=>x.trim());
        const mismatch=list&&total>0&&names.length>0&&names.length!==total;
        const open=mismatch||/few|several|multiple|around|about \d|no |without |not |between /i.test(line)||/[-–—]| to /i.test(label||'');
        detail('pages',sp,open,{task:true,...(mismatch?{conflict:true,q:'You specified '+total+' pages and listed '+names.length+'. Which pages should we build?'}:{})});
      }
      for(const [id,title,re] of features){
        for(const m of line.matchAll(re)){
          if(id==='search'&&/faceted $/i.test(line.slice(0,m.index)))continue;
          if(id==='booking'&&/^reservations?$/i.test(m[0])&&/^\s+(?:about|regarding|concerning)\b/i.test(line.slice(m.index+m[0].length)))continue;
          const sp=matchSpan(m);
          if(owner&&!/\b(?:build|add|implement|include|create|need|want)\b/i.test(line))continue;
          // A dependency is not a second instruction about its object.
          if(/^(?:no|without) .+ (?:needed|required) for $/i.test(line.slice(0,m.index)))continue;
          const local=line.slice(0,m.index+m[0].length)+line.slice(m.index+m[0].length).split(/,\s*(?:not |excluding )/i)[0];
          const state=intent(local,m.index,m.index+m[0].length,query,true);
          if(state!=='context')previousFeatures.push({id,start:m.index});
          if(state==='context')continue;
          const negative=state==='no', open=state!=='yes'&&!negative;
          const quotes=negative||open?whole:sp;
          if(negative||open)covered.push(whole);
          let q='Should the first release include '+topicName(title)+'?';
          if(state==='later')q='When should we revisit '+topicName(title)+' after the initial release?';
          if(state==='conditional')q='Can we include '+title.toLowerCase()+' now, given the condition in '+quote(line.slice(0,120))+'?';
          if(state==='choice')q='Which option should we include from '+quote(line.slice(0,100))+'?';
          const nonMandatory=id==='login'&&/\bwithout\b/i.test(line)&&/\bcheck[- ]?out\b/i.test(line);
          add(id,title,open?'Unclear':'Confirmed',nonMandatory?'Checkout without mandatory login':negative?'Exclude '+sp.text:sp.text,quotes,
            {task:state==='yes',kind:'feature',stance:open?'':state,q,reason:state});
          hasFeature=true;
        }
      }
      // Capture new noun phrases as named questions. Never auto-commit an unseen capability.
      if(!approval&&!owner&&!historical.test(line)&&unknown<20){
        const request=/\b(?:add|include|implement|integrate|enable|support|build|create|need|requires?|set up|with|exclude|skip|omit|without)\s+/i.exec(line);
        if(request){
          const offset=request.index+request[0].length;
          for(const piece of line.slice(offset).matchAll(/[^,]+?(?=\s+(?:and|or|with|plus|without)\s+|,|$)/gi)){
            const raw=piece[0].trimStart().replace(/^(?:(?:and|or|with|plus|without|add|include|enable|implement|an?|the|our)\s+)+/i,'').split(/\s+(?:for|at|by|in|only|if|after|before|once|to|from|when|next|later)\b/i)[0].trim();
            if(!/^[a-z][\w-]*(?: [\w-]+){0,4}$/i.test(raw)||raw.length<4||raw.length>65||unknown>=20||
              /\b(?:kar|do|for|to|from|it|this|that|not|no|your|you|we|us|they|only|both|please|something|budget|deadline|launch|date|now|phase|version|later|optional|mandatory|must|is|are|features?|website|site|project|pages?|team|approval|photos?|content|images?|copy|simple|modern|fast|clean|build|provide|want|have|be)\b/i.test(raw))continue;
            const at=offset+piece.index+piece[0].indexOf(raw),sp=span(at,at+raw.length);
            if(covered.some(c=>c.start<sp.end&&c.end>sp.start&&c!==whole)||features.some(([, ,re])=>raw.match(re)))continue;
            if(/^(?:cont\w+|enq\w+) form$/i.test(raw)){flag(sp,'Check spelling','Did you mean a contact form?');continue;}
            const id='custom_'+raw.toLowerCase().replace(/\W+/g,'_');
            const state=intent(line,at,at+raw.length,query,true);
            const title=raw[0].toUpperCase()+raw.slice(1);
            add(id,title,'Unclear',raw,whole,{kind:'feature',reason:['later','choice','conditional'].includes(state)?state:'candidate',
              q:'Should we include '+quote(raw)+' in the first release, and how should it work?'});
            previousFeatures.push({id,start:at});covered.push(sp);unknown++;hasFeature=true;
          }
        }
      }
      previousFeatures.sort((a,b)=>a.start-b.start);
      recent=previousFeatures.length?[...recent,...previousFeatures].slice(-2):/\bchanged (?:our|my) mind/i.test(line)?recent:[];
      if(previousFeatures.length>1&&alternatives.test(line)){
        const peers=[...new Set(previousFeatures.map(f=>f.id))];
        for(const id of peers){
          const row=records.get(id);
          if(row?.reason==='choice'){ row.options=peers; row.otherNames=peers.filter(k=>k!==id).map(k=>records.get(k).title.toLowerCase()); }
        }
      }
      const windowDates=[...line.matchAll(dates)];
      const dateRange=windowDates.length===2&&/\bbetween\b.*\band\b|\bfrom\b.*\bto\b/i.test(line);
      for(const m of windowDates){
        const sp=matchSpan(m), key=dateKey(m[0]);
        const prefix=line.slice(0,m.index);
        const bound=/(?:not sooner than|no sooner than|no earlier than|no later than|not later than|on or before|not after|not before|after|before|on or after|at the earliest|at the latest|from|until)\s*$/i.exec(prefix);
        const launch=/\b(?:launch|due|deadline|deliver|ready|go live|live|finish|complete|release|ship|by)\b/i.test(line);
        const repeated=!!key&&records.get('timing')?.key===key&&/^(?:that is|i\.?e\.?|same date|equivalent to)\b/i.test(line);
        if(owner||historical.test(line)||/\b(?:kickoff|start|invoice|deposit|draft|meeting|event|conference|wedding|concert|festival)\b/i.test(line)&&!/\b(?:launch|deadline|live)\b/i.test(line)){
          flag(whole,'Other date','Is this a separate milestone, and when should the project launch?');
        }else {
          const by=!bound&&/\bby\s*$/i.exec(prefix);
          const dateSpan=bound?span(bound.index,sp.end-base):sp;
          detail('timing',dateSpan,!key||key<asOf||dateRange||(!launch&&!repeated)||/\b(?:around|approx|instead|not(?! before))\b/i.test(line),
            {...(by?{qualifier:'By '}:{}),key:bound?bound[0].trim().toLowerCase()+' '+key:key,...(!key?{q:'Please confirm a valid launch date in YYYY-MM-DD format.'}:{})});
        }
      }
      for(const m of line.matchAll(/\b(?:asap|quickly|soon|urgent(?:ly)?|immediately|tomorrow|next (?:week|month)|(?:within |in )?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (?:weeks?|days?|months?)|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b/gi)){
        if(!owner)detail('timing',matchSpan(m),true,{vague:true});
      }
      const written=writtenBudget(line);
      if(written){
        add('budget','Budget',written.open||tentative?'Unclear':'Confirmed',written.value,whole,{key:amountKey(written.value)});
        covered.push(whole);
      }
      for(const m of line.matchAll(money)){
        const marked=currencyMark.test(m[0]);
        if(!marked&&(!budgetCue.test(line)||!/(?:budget|spend|limit|cost|fee|price|pay)(?: is| of|:)?\s*$/i.test(line.slice(0,m.index))))continue;
        const sp=matchSpan(m);
        const cap=/^(?:no more than|at most|up to|maximum|must not exceed)\b/i.test(m[0])&&/\b(?:project|website|build|development|app)\b/i.test(line);
        if((!budgetCue.test(line)&&!cap)||unrelatedPrice.test(line)){
          flag(whole,'Other amount','Does this amount affect the project budget?');continue;
        }
        const tail=line.slice(m.index+m[0].length);
        const negativeAmount=/(?:\b(?:negative|minus)\s*|[-−]\s*)$/i.test(line.slice(0,m.index));
        const unsure=!marked||negativeAmount||questionableRange(m[0])||/(?:\+|\b(?:plus|excluding|including|before|after))\s*(?:\d+(?:\.\d+)?\s*%\s*)?(?:all\s+)?(?:gst|tax(?:es)?|vat|fees?)\b/i.test(tail)||/around|about|approximately|roughly|estimate|not (?!exceed)|\bor\b/i.test(line)
          ||/\b(?:design|development|marketing|hosting) budget\b/i.test(line)
          ||/^\s*(?:[a-z]+|[-–—/+%])/i.test(tail)&&!/^ (?:on (?:the )?(?:build|project|site)|for|and|with|including|excluding|plus)\b/i.test(tail)
          ||/\d,\d(?:\D|$)|\d,\d\d(?:\D|$)(?!,)/.test(m[0].replace(/,\d\d(?=,)/g,''))
          ||(/ and /i.test(m[0])&&!/between/i.test(m[0]));
        const bound=/\b(?:maximum|minimum|max|min|capped|cap|limit|ceiling|cannot exceed|no less than)(?: (?:project )?(?:budget|spend|spending(?: limit)?|cost|price))?(?: is| at| of|:)?\s*$/i.exec(line.slice(0,m.index));
        const moneySpan=bound?span(bound.index,sp.end-base):sp;
        detail('budget',unsure?whole:moneySpan,unsure,{key:amountKey(moneySpan.text)});
      }
      for(const m of line.matchAll(vagueStyle)){
        const cost=/affordable|cheap|budget|cost|inexpensive/i.test(m[0]);
        if(/^fast$/i.test(m[0]))flag(matchSpan(m),'Performance target','What load time and connection speed should we test against?');
        else detail(cost?'budget':'style',matchSpan(m),true,{vague:cost});
      }
      // Keep unrecognised specifications even when another term was recognised.
      const residue=line.split('');
      for(const sp of covered)residue.fill(' ',sp.start-base,sp.end-base);
      const leftover=residue.join('').replace(/\b(?:a|an|the|our|my|we|i|you|it|please|need|want|now|set|would|like|us|can|could|should|must|is|be|will|for|on|with|by|and|or|but|to|of|from|in|at|has|have|had|does|do|build|create|make|add|include|implement|system|feature|also|that|lets?|diners|users?|visitors?|customers?|able|launch|live|go|due|deadline|budget|project|up|asap|maybe|only|if|refrain|implementing|already|previous|existing|old|essential|mandatory|required|exclude|no|not|without|omit|skip|never|under|circumstances|indispensable|banana|hai|chahiye|provide|send|paid)\b/gi,' ').trim();
      if(!covered.length||/[\p{L}]{3}|[\u0900-\u097F]/u.test(leftover))flag(whole);
    }
    function missing(id){
      if(!records.has(id))records.set(id,missingRow(id));
    }
    missing('project');
    if(site)missing('pages');
    if(!hasFeature&&site)missing('features');
    missing('timing');missing('budget');
    if(!records.has('content')){
      if(!records.has('photos')&&!records.has('copy'))missing('content');
      else {missing('photos');missing('copy');}
    }
    missing('approval');
    return refresh([...records.values()].sort((a,b)=>Number(!!b.conflict)-Number(!!a.conflict)||(a.spans[0]?.start??Infinity)-(b.spans[0]?.start??Infinity)));
  }
  function missingRow(id){
    return {id,title:fields[id][0],q:fields[id][1],status:'Missing',value:'',spans:[],task:false,kind:'detail',stance:''};
  }
  function refresh(rows){
    const next=rows.slice();
    for(const [parent,child] of [['booking','bookingFlow'],['form','formFields']]){
      const active=next.some(r=>r.id===parent&&r.task&&r.status==='Confirmed');
      const index=next.findIndex(r=>r.id===child);
      if(active&&index<0)next.push(missingRow(child));
      if(!active&&index>=0)next.splice(index,1);
    }
    return next;
  }
  function questions(rows){
    const rank=r=>r.conflict?-10:r.kind==='feature'?-1:order.includes(r.id)?order.indexOf(r.id):20;
    return rows.filter(r=>r.status!=='Confirmed').sort((a,b)=>rank(a)-rank(b));
  }
  function replyWarning(r,text,choice){
    if(choice==='open')return '';
    if(/\b(?:(?:still )?waiting (?:for|on)|waiting to hear|not final|awaiting|only once|only when|once (?:we|our|the|they|it)|until .+ (?:signs?|agrees?|approves?)|pending|subject to|depends? on|if|unless|not yet decided|yet to decide|undecided|not sure)\b/i.test(text))
      return 'The decision still depends on a condition. Keep it open until the client confirms.';
    if(choice==='yes'&&r.reason==='choice'&&r.otherNames?.some(name=>text.toLowerCase().includes(name)))return 'The reply mentions another option. Confirm the selected option only.';
    if(choice==='yes'&&r.reason==='choice'&&/\b(?:both|either|or|whichever)\b/i.test(text))
      return 'Please confirm a single option first.';
    if(choice==='yes'&&/\b(?:decided against|off the table|ruled out|not settled|not decided|undecided|no (?:launch )?(?:budget|date) yet|phase two|after launch)\b/i.test(text))
      return 'The reply appears unresolved, deferred or negative. Check it before including this item.';
    if(choice==='yes'&&r.id==='budget'&&writtenBudget(text,true)?.open)
      return 'Please clarify the currency, amount or limits before confirming the budget.';
    if(r.kind==='feature'||['project','features','pages'].includes(r.id)){
      const no=!doubleNegative.test(text)&&(negation.test(text)||/\b(?:forbidden|prohibited|excluded|out of scope|unnecessary|disallowed|nope|removed|avoided|omitted|rejected)\b/i.test(text));
      const yes=/^\s*(?:yes|definitely|please include|absolutely|include|add)\b/i.test(text);
      if(choice==='yes'&&(no||needsDecision(text)||deferred.test(text)||rejection.test(text)||conditional.test(text)||uncertain.test(text)||text.trim().endsWith('?')))
        return 'This reply sounds negative or conditional. Choose Exclude from scope or Keep open, or clarify the wording.';
      if(choice==='exclude'&&yes&&!no)return 'This reply sounds positive. Check the wording or choose Include in scope.';
    }
    if(choice==='yes'&&r.id==='timing'&&[...text.matchAll(dates)].some(m=>!dateKey(m[0])))
      return 'Check the date or keep it open. Use a valid date in YYYY-MM-DD format.';
    return '';
  }
  function resolve(rows,id,text,choice){
    if(!text.trim())throw Error('Enter a reply.');
    const selected=rows.find(x=>x.id===id);
    if(selected&&replyWarning(selected,text,choice))choice='open';
    return refresh(rows.flatMap(r=>{
      if(choice==='yes'&&selected?.options?.includes(r.id)&&r.id!==id&&r.reason==='choice')
        return [{...r,task:false,stance:'no',reason:'',status:'Confirmed',value:'Excluded by choice of '+selected.title,reply:text}];
      if(r.id!==id)return [r];

      if(r.id==='content'&&choice!=='open'){
        const partial=analyse(text).filter(a=>['photos','copy'].includes(a.id)&&a.status==='Confirmed');
        if(partial.length===1){
          const one=partial[0].id,other=one==='copy'?'photos':'copy';
          return [{...r,id:one,title:fields[one][0],status:'Confirmed',reply:text,value:text,q:fields[one][1]},missingRow(other)];
        }
      }
      const open=choice==='open',exclude=choice==='exclude';
      const parsed=id==='budget'?writtenBudget(text,true):null;
      const answer=parsed&&!parsed.open?parsed.value:text;
      return [{...r,edited:false,reply:text,conflict:open&&r.conflict,status:open?'Unclear':'Confirmed',reason:open?r.reason:'',
        qualifier:'',value:exclude?'Excluded — '+text:(r.kind==='feature'?r.title+' — ':'')+answer,
        task:!open&&!exclude&&(r.kind==='feature'||r.kind==='project'||['project','pages','features'].includes(id)),stance:exclude?'no':open?'':'yes'}];
    }));
  }
  function line(r){return r.title+' — '+(r.status==='Confirmed'?(r.qualifier||'')+r.value:'To be confirmed')+(r.edited?' [User edit]':r.reply?' [Client reply]':'');}
  function draft(rows){return rows.map(line).join('\n');}
  const labels=Object.fromEntries([...Object.entries(fields).map(([k,v])=>[k,v[0]]),...features.map(([k,v])=>[k,v])]);
  function validDatePhrase(s){const m=[...s.matchAll(dates)];return m.length===1&&!!dateKey(m[0][0]);}
  return {analyse,questions,resolve,line,draft,refresh,replyWarning,writtenBudget,validDatePhrase,labels,featureIds:features.map(f=>f[0])};
})();
if(typeof module!=='undefined')module.exports=BriefEngine;
