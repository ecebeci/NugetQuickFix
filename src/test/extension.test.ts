import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';
import { searchNugetPackages } from '../extension';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	suite('searchNugetPackages Tests', () => {
		let showErrorMessageStub: sinon.SinonStub;
		let fetchStub: sinon.SinonStub;

		setup(() => {
			showErrorMessageStub = sinon.stub(vscode.window, 'showErrorMessage');
			fetchStub = sinon.stub(globalThis, 'fetch');
		});

		teardown(() => {
			sinon.restore();
		});

		test('Returns up to 5 packages when the request succeeds', async () => {
			fetchStub.resolves(new Response(JSON.stringify({
				data: [
					{id: 'TestPkg1'}, {id: 'TestPkg2'},
					{id: 'TestPkg3'}, {id: 'TestPkg4'},
					{id: 'TestPkg5'}, {id: 'TestPkg6'}
				]
			})));
			const result = await searchNugetPackages('Test');
			assert.strictEqual(result?.length, 5);
			assert.strictEqual(showErrorMessageStub.called, false);
		});

		test('Returns undefined and shows error message when the request fails', async () => {
			fetchStub.rejects(new Error('Network Error'));
			const result = await searchNugetPackages('Test');
			assert.strictEqual(result, undefined);
			assert.strictEqual(showErrorMessageStub.called, true);
		});

		test('Returns undefined and shows error message on a non-2xx response', async () => {
			fetchStub.resolves(new Response('Server Error', { status: 500 }));
			const result = await searchNugetPackages('Test');
			assert.strictEqual(result, undefined);
			assert.strictEqual(showErrorMessageStub.called, true);
		});
	});
});
