/*content code*/

function overrideVisitedColour(colour) {   
    var style = document.getElementById("linkvisitor_override");    
    if (style == null && colour.length > 0) {
        style = document.createElement("style");
        
        if (style != null) {
            style.setAttribute("id", "linkvisitor_override");
            style.setAttribute("type", "text/css");
        }
    
        var heads = document.getElementsByTagName("head");
        if(heads != null && heads.length > 0)
            heads[0].appendChild(style);
        else
            document.documentElement.appendChild(style);
    }
    
    if (colour.length > 0 && colour !== 'none') {
    style.textContent = "a:visited, a:visited * { color: " + colour + " !important; }";
    }
    else if (style != null) {
    style.textContent = "";
    }
}
/*
function markAll(visit) {
    browser.runtime.sendMessage({type: 'linkvisitor-markall-' + (visit ? 'visited' : 'unvisited')})
}

function markSelected(visit) {
    browser.runtime.sendMessage({type: 'linkvisitor-markselected-' + (visit ? 'visited' : 'unvisited')})
}

function toggleLink(link) {
    if (link && link.href) {
        browser.runtime.sendMessage({type: 'linkvisitor-togglelink', url: link.href})
    }
}
*/

(function() {

function getSelectedLinks() {
    var selection =  window.getSelection();
    var links = [];
       
    if (document.links && document.links.length > 0 && String(selection).length > 0)
    {   
        for (var i = 0; i < document.links.length; i++) {
            var link = document.links[i];
            if (selection.containsNode(link, true)) {
                links.push(link);
            }
        }
    }
    
    return links;
}

function getSafeLinks(links) {
    var safeLinks = [];
    var linkPresent = {};
    
    for(var i = 0; i < links.length; ++i) {
        if (links[i].href && !links[i].href.startsWith('javascript:') && !linkPresent[links[i].href]) {
            linkPresent[links[i].href] = true;
            safeLinks.push({url: links[i].href});
        }
    }
    
    return safeLinks;
}

function getLinks(url) {
    var links = [];

    if (document.links && document.links.length > 0) {
        for (var i = 0; i < document.links.length; i++) {
            if (document.links[i].href === url) {
                links.push(document.links[i]);
            }
        }
    }

    return links;
}

// Firefox reuses a URL's cached visited state while any link to it is still
// registered (bug 1762387), so remove the href of all links to the URL first
// and then restore it. An empty href would not do for links to the page
// itself, because it points to the page again.
function refreshLinks(links) {
    var hrefs = [];
    for (var i = 0; i < links.length; i++) {
        hrefs.push(links[i].getAttribute('href'));
        links[i].removeAttribute('href');
    }
    for (var j = 0; j < links.length; j++) {
        links[j].setAttribute('href', hrefs[j]);
    }
}

function updateProgress(progress) {
    var progressElem = document.getElementById("linkvisitor_progress");
    if (!progressElem) {
        progressElem = document.createElement("div");

        if (progressElem != null) {
            progressElem.setAttribute("id", "linkvisitor_progress");
            progressElem.setAttribute("class", "linkvisitor-progress");
            progressElem.setAttribute("style", "display: block");
        }

        document.documentElement.appendChild(progressElem);
    }
    else if (progress.item === 1) {
        progressElem.setAttribute("style", "display:block");
    }

    progressElem.textContent = progress.item + ' / ' + progress.total;

    if (progress.item === progress.total) {
        if (progress.cancelled) {
            progressElem.setAttribute("style", "display: none");
        }
        else {
            window.setTimeout(function () {
                progressElem.setAttribute("style", "display: none");
            }, 2000);
        }
    }
}


browser.runtime.onMessage.addListener(function(message, sender, response) {
    var result;
    
    switch (message.type) {
        default:
            result = false;
            break;
            
        case "linkvisitor-refreshlink":
            if (message.url) {
                refreshLinks(getLinks(message.url));
            }
            if (message.progress) {
                updateProgress(message.progress);
            }
            result = true;
            break;
            
        case "linkvisitor-markall":
            result = {
                links: getSafeLinks(document.links),
                visit: message.visit
            };
            break;
            
        case "linkvisitor-markselected":
            result = {
                links: getSafeLinks(getSelectedLinks()),
                visit: message.visit
            };
            break;
    }

    response(result);
});

})();
