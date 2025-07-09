function generateItems(arr) {
    if (arr.length === 0 || !Array.isArray(arr)) {
        return
    }
    
    const allItems = [];
    const letterMap = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    arr.forEach((item, index) => {
        const code = letterMap[index];
        
        for (let i = 1; i <= item; i++) {
            allItems.push(`${code}${i}`);
        }
    });

    return allItems;
}

function generateCombinations(item, length) {
    if (item.length < length || length === 0) {
        return [];
    }

    input = generateItems(item);

    const result = [];
    const combination = [];

    processCode(input, length, 0, combination, result);

    return result;
}

function processCode(input, length, start, combination, result) {
    if (combination.length === length) {
        const tmp = combination.slice();
        result.push(tmp);
        combination.pop();
        return [combination, result];
    }

    for (let i = start; i < input.length; i++) {
        const item = input[i];
        const code = item[0];

        let skip = false;
        for (const el of combination) {
            if (el[0] === code) {
                skip = true;
                break;
            }
        }
        if (skip) {
            continue;
        }

        combination.push(item);
        processCode(input, length, i + 1, combination, result);
    }

    if (combination.length > 0) {
        combination.pop();
    }

    return [combination, result];
}

module.exports = generateCombinations;