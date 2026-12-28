"""Keep typed item text above purchase search results. CSS-only, no invoice logic changes."""
from pathlib import Path
import argparse,hashlib,re

STYLE = 'r427-tools4-purchase-compact'
OLD = '#purchase.r419-ready .sale-picker-pane .sale-search-wrap{display:block!important;position:static!important;margin:0 0 4px!important;padding:0!important;min-height:0!important}'
NEW = '#purchase.r419-ready .sale-picker-pane .sale-search-wrap{display:block!important;position:static!important;margin:0 0 4px!important;padding:0!important;flex:0 0 auto!important;min-height:44px!important;height:auto!important;box-sizing:border-box!important}'
ADDITION = """
/* The purchase search field is a fixed-size flex child; only the result list shrinks and scrolls. */
#purchase.r419-ready .sale-picker-pane>#purchasePickerWrap{position:static!important;inset:auto!important;z-index:auto!important;flex:1 1 0!important;min-height:0!important;max-height:none!important;overflow-x:hidden!important;overflow-y:auto!important;box-sizing:border-box!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important}
"""
def apply(data):
    s=data.decode()
    a=s.index('<style id="'+STYLE+'">')
    b=s.index('</style>',a)
    snippet=s[a:b]
    assert snippet.count(OLD)==1 and ADDITION not in s
    patched=snippet.replace(OLD,NEW,1)+ADDITION
    result=s[:a]+patched+s[b:]
    # The only edited bytes belong to this one scoped style block.
    assert result.replace(patched,snippet,1)==s
    assert result.count('id="pSearch"')==1
    assert result.count('id="purchasePickerWrap"')==1
    assert result.count('oninput="beep();renderPurchasePicker()"')==1
    assert 'html:has(body>#purchaseNewProductModal.show) #purchasePickerWrap,' in result
    return result.encode()

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('html',type=Path)
    p.add_argument('--output',type=Path)
    args=p.parse_args()
    data=apply(args.html.read_bytes())
    (args.output or args.html).write_bytes(data)
    print('Purchase search CSS verified:',hashlib.sha256(data).hexdigest())
