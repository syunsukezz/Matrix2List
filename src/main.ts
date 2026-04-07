import './style.css';
import matrix2list from './assets/matrix2list.drawio.svg';
function app(){
    const app = document.getElementById('app');
    if (!app) return;
    const title = document.createElement('h1');
    title.textContent = 'Matrix to List';
    app.appendChild(title);

    const description = document.createElement('p');
    description.innerHTML = `列と行が存在するマトリックス表のcsvファイルを1要素につき1行のリスト形式のcsvファイルに変換します。<br>
    逆の変換はできません。そんな機能いらないよね？<br>
    変換後のcsvファイルは、元のファイル名に_listを付加した名前でダウンロードされます。<br>
    `;
    app.appendChild(description);
    const image = document.createElement('img');
    image.src= matrix2list;
    image.alt = 'Matrix to List Example';
    app.appendChild(image);

    
    
    const checkbox= document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = 'includeZero';
    const label = document.createElement('label');
    label.htmlFor = 'includeZero';
    label.textContent = '0も含める';
    app.appendChild(checkbox);
    app.appendChild(label);
    

    const enableHeaderCheckbox = document.createElement('input');
    enableHeaderCheckbox.type = 'checkbox';
    enableHeaderCheckbox.id = 'enableHeader';
    const enableHeaderLabel = document.createElement('label');
    enableHeaderLabel.htmlFor = 'enableHeader';
    enableHeaderLabel.textContent = 'ヘッダー行を有効にする';
    app.appendChild(enableHeaderCheckbox);
    app.appendChild(enableHeaderLabel);

    const inputFieldset = document.createElement('fieldset');
    const inputLegend = document.createElement('legend');
    inputLegend.textContent = 'ヘッダー行の内容';
    inputFieldset.appendChild(inputLegend);
    const headerNames = ['行名', '列名', '値名'];
    const headerElements: HTMLInputElement[] = [];
    for (let i = 0; i < 3; i++) {

        const headerElement = document.createElement('input');
        headerElement.type = 'text';
        headerElement.id = 'headerText';
        headerElement.placeholder = headerNames[i] + 'を入力';
        inputFieldset.appendChild(headerElement);
        app.appendChild(inputFieldset);
        headerElements.push(headerElement);
    }

    enableHeaderCheckbox.addEventListener('change', (event) => {
        const isChecked = (event.target as HTMLInputElement).checked;
        inputFieldset.disabled = !isChecked;
        if (!isChecked) {
            headerElements.forEach(element => {
                element.value = '';
            });
        }
    });
    inputFieldset.disabled = true;
    const input = document.createElement('input');
    input.type ='file';
    input.accept = '.csv';
    input.addEventListener('change', (event) => {
        if(enableHeaderCheckbox.checked && headerElements.some(element => element.value.trim() === '')) {
            alert('ヘッダー行を有効にする場合は、ヘッダー行の内容を入力してください');
            return;
        }
        const filename = (event.target as HTMLInputElement).files?.[0]?.name || 'output';
        handleFileSelect(event, (matrix) => {
            
            const list = matrixToList(matrix, checkbox.checked, enableHeaderCheckbox.checked, headerElements.map(element => element.value));
            downloadCSV(list, filename.replace('.csv', '') + '_list.csv');
        });
    });
    app.appendChild(input);
    

    
    

}
app();



function handleFileSelect(event: Event, callback: (matrix: string[][]) => void) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return [];

    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target?.result as string;
        const matrix = text.split('\n').map(row => row.split(',').map(String));
        callback(matrix);
    };

    reader.readAsText(file);
}

function matrixToList(matrix: string[][], includeZero: boolean, enableHeader: boolean, headerText?: string[]): string[][] {
    const list: string[][] = [];
    const cols = matrix[0];
    const rows = matrix.map(row => row[0]);
    
    
    for (let i = 1; i < matrix.length; i++) {
        for (let j = 1; j < matrix[i].length; j++) {

            if (includeZero) {
                if (matrix[i][j] !== '') {
                    list.push([rows[i], cols[j], matrix[i][j]]);
                }
            } else {
                if (matrix[i][j] !== '' && matrix[i][j] !== '0') {
                    list.push([rows[i], cols[j], matrix[i][j]]);
                }
            }
        }
    }
    if (enableHeader && headerText) {
        if (headerText.length !== 3) {
            alert('ヘッダー行の内容はカンマ区切りで 3 つの要素を入力してください');
            return list;
        }
        list.unshift(headerText);
    }

    return list;
}
function downloadCSV(data: string[][], filename: string) {
    const csvContent = data.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}