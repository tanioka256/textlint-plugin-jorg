import { parse } from "../src/parser";
import { test as textlint_test, isTxtAST } from "@textlint/ast-tester";
import * as fs from "node:fs/promises";

describe( "parser module", () => {

    test( "empty org", async () => {

        const ast = await parse( "" );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();

        expect( ast.type ).toBe( "Document" );

    } );

    test( "hello org", async () => {

        const ast = await parse( "こんちには" );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

    test( "headline", async () => {

        const path = "test/res/headline.org";
        const text = await fs.readFile( path, { encoding: 'utf-8' } );
        const ast  = await parse( text, path );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

    test( "paragraph", async () => {

        const path = "test/res/paragraph.org";
        const text = await fs.readFile( path, { encoding: 'utf-8' } );
        const ast  = await parse( text, path );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

    test( "paragraph (BOM+DOS)", async () => {

        const path = "test/res/paragraph-bom-dos.org";
        const text = await fs.readFile( path, { encoding: 'utf-8' } );
        const ast  = await parse( text, path );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

    test( "paragraph (BOM+MAC)", async () => {

        const path = "test/res/paragraph-bom-mac.org";
        const text = await fs.readFile( path, { encoding: 'utf-8' } );
        const ast  = await parse( text, path );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

    test( "link", async () => {

        const path = "test/res/link.org";
        const text = await fs.readFile( path, { encoding: 'utf-8' } );
        const ast  = await parse( text, path );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

    test( "caption", async () => {

        const path = "test/res/caption.org";
        const text = await fs.readFile( path, { encoding: 'utf-8' } );
        const ast  = await parse( text, path );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

    test( "verse", async () => {

        const path = "test/res/verse.org";
        const text = await fs.readFile( path, { encoding: 'utf-8' } );
        const ast  = await parse( text, path );

        expect( () => { textlint_test( ast ) } ).not.toThrow();
        expect( isTxtAST( ast ) ).toBeTruthy();
    } );

} );
