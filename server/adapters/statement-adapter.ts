import type { Transaction } from '../../shared/types';

import * as ceskaSporitelna from './ceska-sporitelna-csv-adapter';
import * as revolut from './revolut-csv-adapter';

/**
 * Recognises which bank a CSV export came from and parses it. `account` names the account for exports that don't
 * (Česká spořitelna pension statements). Throws UNSUPPORTED_FILE for anything else.
 */
export const parseAnyStatement = (file: Buffer, account?: string): Transaction[] => {
	const text = ceskaSporitelna.decodeCsv(file);

	if (revolut.isRevolutStatement(text)) {
		return revolut.parseStatement(text);
	}

	return ceskaSporitelna.parseStatement(file, account);
};
