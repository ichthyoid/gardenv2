//import { readImg, writeCanvas } from 'https://cdn.jsdelivr.net/npm/image-js@1.7.1/+esm';
//import { } from 'https://cdn.jsdelivr.net/npm/danfojs@1.2.0/+esm';
const button = document.getElementById("confirm");
button.addEventListener("click", function(){
    const colNames = [
        'id',
        'title',
        'author',
        'fandom',
        'posted_day',
        'posted_month',
        'posted_year',
        'rating',
        'warnings',
        'categories',
        'status',
        'relationships',
        'characters',
        'freeform',
        'summary',
        'series_num',
        'series_name',
        'language',
        'words',
        'current_chapters',
        'total_chapters',
        'comments',
        'kudos',
        'bookmarks',
        'hits',
        'marked_for_later',
        'visit_day',
        'visit_month',
        'visit_year',
        'updates',
        'visits'
    ];
    let year = document.getElementById('target-year').value;
    let data_text = document.getElementById('ao3-data').value.split('\n');
    let data = [];
    data_text.forEach(work_data => {
        if (work_data != ''){
            data.push(work_data.split('\t'));
        }
    });
    console.log(data);

    // data functions
    function filterCol(data, colName, filter){
        let colNum = colNames.indexOf(colName);
        let filteredData = [];
        data.forEach(function(column){
            if (column[colNum] == filter){
                filteredData.push(column);
            };
        });
        return filteredData;
    };

    function sumCol(data, colName){
        let colNum = colNames.indexOf(colName);
        let total = 0;
        data.forEach(function(column){
            total += Number(column[colNum]);
        });
        return total;
    };

    function rankCol(data, colName, slice=0){
        let colNum = colNames.indexOf(colName);
        let dataMap = new Map();
        data.forEach(function(column){
            let colVals = column[colNum].split(',');
            for (const e of colVals){
                if (e != '' && dataMap.has(e)){
                    dataMap.set(e, dataMap.get(e) + 1);
                } else {
                    dataMap.set(e, 1);
                };
            };
        });
        let dataSorted = [...dataMap.entries()].sort((a,b) => b[1] - a[1]);
        console.log(dataSorted);
        if (slice > 0){
            return dataSorted.slice(0, slice);
        } else {
            return dataSorted;
        };
    };

    function formatList(list){
        let out = [];
        for (const item of list){
            out.push(item[0] + ' (' + item[1] + ')');
        };
        return out.join(', ');
    };

    //
    if (year != ''){
        data = filterCol(data, 'visit_year', year);
    };
    data = filterCol(data, 'marked_for_later', '');
    console.log(data);
    let summary = [];
    summary.push("Words: " + sumCol(data, 'words'));
    summary.push("Works: " + data[0].length);
    let relationships = rankCol(data, 'relationships', 5);
    //console.log(formatList(relationships));
    summary.push("Top Relationships: " + formatList(relationships));
    summary.push("Top Characters: " + formatList(rankCol(data, 'characters', 5)));
    summary.push("Top Tags: " + formatList(rankCol(data, 'freeform', 5)));
    summary.push("Top Fandoms: " + formatList(rankCol(data, 'fandom', 5)));
    document.getElementById('output-text').innerText = summary.join('\n');
    
    var c = document.getElementById("canvas-1");
    var ctx = c.getContext("2d");
    var img = document.getElementById("img-1");
    ctx.drawImage(img, 0,0, 512, 512);
    ctx.fillText(summary[0], 10, 10);
    ctx.fillText(summary[1], 10, 20);
});