// A fictional lunch vignette. No charge is made before the final choice.
;(() => {
  let active = null
  const scenes = {
    guard: {
      title:'保安叔叔的菜单',
      line:'保安叔叔指着你的手机，忍住笑说：“你备注了三次不要葱。刚好，今天饭堂的番茄炒蛋就没放葱。”',
      extra:['menu','退单，帮忙画一张无葱菜单',0,12,1,0,1,'一根葱的肖像','你给葱画了两撇小胡子，再打上红叉。保安叔叔看了半天，问你画的是不是他。']
    },
    leader: {
      title:'值班主任也饿了',
      line:'值班主任正要开口，肚子先响了一声。你们都笑了。“先跟店家商量退单吧。对了，你们最想让饭堂加什么菜？”',
      extra:['vote','退单，替同学提议加菜',0,10,0,0,2,'一人一票','你们给豉汁排骨投了两票。主任悄悄又给糖水画了一颗星，说那是装饰。']
    },
    quiet: {
      title:'多出来的那双筷子',
      line:'围栏边只有你和同桌。店家发来消息：“饭还没装盒，要不要再放一双筷子？”同桌刚说完“不饿”，肚子就叫了。',
      extra:['accept','确认外卖，和同桌分享',12,20,0,2,2,'一盒饭，两双筷子','你们坐在树荫下分完了鸡排饭。最后一块谁都不肯吃，只好猜拳决定。']
    }
  }
  const choices = [
    ['cancel','和店家商量退单',0,5,0,0,0,'虚惊一场','店家爽快地取消了预订。餐还没做，校园卡一分也没扣。'],
    ['canteen','退单，去饭堂吃番茄炒蛋饭',7,20,0,2,0,'饭堂靠窗的座位','退单成功。饭堂阿姨又给你添了一勺番茄汁，刚好够拌完最后半碗饭。']
  ]
  const effects = ([,,cost,mins,study,health,social]) => [
    cost?'校园卡 ¥'+cost:'不扣费',mins+' 分钟',study&&'学习 +'+study,health&&'活力 +'+health,social&&'交友 +'+social
  ].filter(Boolean).join(' · ')
  window.openTakeout = function openTakeout(){
    if(menu==='takeout'&&active)return
    if(!atOutdoorGoal(byId.entry))return walkGuide.to('entry',0,0,'南门 · 围栏边','取外卖',openTakeout)
    // Getting caught at the fence is the likely case: a guard or a teacher is
    // almost always passing by. Only a quiet corner lets the meal through.
    const roll=Math.random(), encounter=roll<.5?'guard':roll<.85?'leader':'quiet'
    const scene=scenes[encounter], options=[scene.extra,...choices]
    const ticket=active={}
    function show(){
      const html='<div class="card"><b>围栏边 · 鸡排饭预订 ¥12</b><p>'+scene.line+'</p><small>尚未扣费，关闭可放弃。仅使用游戏内校园卡。</small></div>'+
        '<div id="takeoutChoices" style="display:grid;gap:8px">'+options.map((o,i)=>
          '<button type="button" class="'+(i===0?'go':'btn')+'" style="display:block;white-space:normal;text-align:left;line-height:1.45;padding:10px 14px"'+(progress.card<o[2]?' disabled':'')+'>'+
          o[1]+'<small style="display:block;font-size:13px;margin-top:3px">'+effects(o)+(progress.card<o[2]?' · 余额不足':'')+'</small></button>').join('')+'</div>'
      modal('takeout',scene.title,'虚构剧情 · 校园卡余额 ¥'+progress.card,html)
      const root=$('takeoutChoices')
      Array.from(root.children).forEach((button,i)=>{
        button.onclick=()=>{
          if(active!==ticket||menu!=='takeout'||root!==$('takeoutChoices'))return
          const option=options[i], [choice,,cost,minutes,study,health,social,title,story]=option
          if(progress.card<cost){show();return}
          active=null
          const meal=choice==='canteen'
          if(meal)return walkGuide.to('food',1,2,'','吃番茄炒蛋饭',finish)
          finish()
          function finish(){
          progress.takeout={count:(progress.takeout?.count||0)+1,encounter,choice,title,cost}
          result(title,minutes,study,health,social,cost,meal?'meal':'takeout')
          modal('takeoutDone',title,'校园卡余额 ¥'+progress.card+' · 游戏内结算',
            '<div class="card"><p>'+story+'</p><b>'+effects(option)+'</b></div><div class="row wrap">'+
            btn('返回校园','closeMenu()','go')+btn('打开日记','journal()')+'</div>')
          }
        }
      })
    }
    show()
  }
})();
