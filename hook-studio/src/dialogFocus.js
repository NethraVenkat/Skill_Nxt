export function trapDialogTab(event){
 if(event.key!=='Tab')return;
 const dialog=event.currentTarget;
 const controls=[...dialog.querySelectorAll('button:not([disabled]),summary,a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]')].filter(el=>el.getClientRects().length>0);
 const first=controls[0],last=controls[controls.length-1];
 if(!first){event.preventDefault();dialog.focus();return}
 if(event.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){event.preventDefault();first.focus()}
}
