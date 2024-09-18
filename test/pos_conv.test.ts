import { PositionConverter } from "../src/pos_conv";


describe( "position_conv module", () => {

    describe( "PositionConverter class", () => {

        test( "empty text", () => {

            const conv = new PositionConverter( "" );

            expect( conv.jorg_pos_upper ).toBe( 1 );
            expect( conv.text_pos_upper ).toBe( 0 );
            expect( conv.position( 1 ) ).toBe( 0 );
            expect( conv.line( 1 ) ).toBe( 1 );
            expect( conv.column( 1 ) ).toBe( 0 );
            expect( conv.jorg_position( 0 ) ).toBe( 1 );
        } );

        test( "multiple line text", () => {

            const conv = new PositionConverter( "abc\nxyz" );

            expect( conv.jorg_pos_upper ).toBe( 8 );
            expect( conv.text_pos_upper ).toBe( 7 );

            expect( conv.position( 4 ) ).toBe( 3 );
            expect( conv.line( 4 ) ).toBe( 1 );
            expect( conv.column( 4 ) ).toBe( 3 );
            expect( conv.jorg_position( 3 ) ).toBe( 4 );

            expect( conv.position( 5 ) ).toBe( 4 );
            expect( conv.line( 5 ) ).toBe( 2 );
            expect( conv.column( 5 ) ).toBe( 0 );
            expect( conv.jorg_position( 4 ) ).toBe( 5 );

            expect( conv.position( 8 ) ).toBe( 7 );
            expect( conv.line( 8 ) ).toBe( 2 );
            expect( conv.column( 8 ) ).toBe( 3 );
            expect( conv.jorg_position( 7 ) ).toBe( 8 );
        } );

        test( "multiple line text (BOM)", () => {

            const conv = new PositionConverter( "\uFEFFabc\nxyz" );

            expect( conv.jorg_pos_upper ).toBe( 8 );
            expect( conv.text_pos_upper ).toBe( 8 );

            expect( conv.position( 4 ) ).toBe( 4 );
            expect( conv.line( 4 ) ).toBe( 1 );
            expect( conv.column( 4 ) ).toBe( 3 );
            expect( conv.jorg_position( 4 ) ).toBe( 4 );

            expect( conv.position( 5 ) ).toBe( 5 );
            expect( conv.line( 5 ) ).toBe( 2 );
            expect( conv.column( 5 ) ).toBe( 0 );
            expect( conv.jorg_position( 5 ) ).toBe( 5 );

            expect( conv.position( 8 ) ).toBe( 8 );
            expect( conv.line( 8 ) ).toBe( 2 );
            expect( conv.column( 8 ) ).toBe( 3 );
            expect( conv.jorg_position( 8 ) ).toBe( 8 );

            expect( conv.jorg_position( 0 ) ).toBe( -1 );
        } );

        test( "multiple line text (CR)", () => {

            const conv = new PositionConverter( "abc\rxyz\r" );

            expect( conv.jorg_pos_upper ).toBe( 9 );
            expect( conv.text_pos_upper ).toBe( 8 );

            expect( conv.position( 4 ) ).toBe( 3 );
            expect( conv.line( 4 ) ).toBe( 1 );
            expect( conv.column( 4 ) ).toBe( 3 );
            expect( conv.jorg_position( 3 ) ).toBe( 4 );

            expect( conv.position( 5 ) ).toBe( 4 );
            expect( conv.line( 5 ) ).toBe( 2 );
            expect( conv.column( 5 ) ).toBe( 0 );
            expect( conv.jorg_position( 4 ) ).toBe( 5 );

            expect( conv.position( 8 ) ).toBe( 7 );
            expect( conv.line( 8 ) ).toBe( 2 );
            expect( conv.column( 8 ) ).toBe( 3 );
            expect( conv.jorg_position( 7 ) ).toBe( 8 );

            expect( conv.position( 9 ) ).toBe( 8 );
            expect( conv.line( 9 ) ).toBe( 3 );
            expect( conv.column( 9 ) ).toBe( 0 );
            expect( conv.jorg_position( 8 ) ).toBe( 9 );
        } );

        test( "multiple line text (CRx2)", () => {

            const conv = new PositionConverter( "abc\r\ryz" );

            expect( conv.jorg_pos_upper ).toBe( 8 );
            expect( conv.text_pos_upper ).toBe( 7 );

            expect( conv.position( 4 ) ).toBe( 3 );
            expect( conv.line( 4 ) ).toBe( 1 );
            expect( conv.column( 4 ) ).toBe( 3 );
            expect( conv.jorg_position( 3 ) ).toBe( 4 );

            expect( conv.position( 5 ) ).toBe( 4 );
            expect( conv.line( 5 ) ).toBe( 2 );
            expect( conv.column( 5 ) ).toBe( 0 );
            expect( conv.jorg_position( 4 ) ).toBe( 5 );

            expect( conv.position( 8 ) ).toBe( 7 );
            expect( conv.line( 8 ) ).toBe( 3 );
            expect( conv.column( 8 ) ).toBe( 2 );
            expect( conv.jorg_position( 7 ) ).toBe( 8 );
        } );

        test( "multiple line text (CRLF)", () => {

            const conv = new PositionConverter( "abc\r\nxyz\r\n" );

            expect( conv.jorg_pos_upper ).toBe( 9 );
            expect( conv.text_pos_upper ).toBe( 10 );

            expect( conv.position( 4 ) ).toBe( 3 );
            expect( conv.line( 4 ) ).toBe( 1 );
            expect( conv.column( 4 ) ).toBe( 3 );
            expect( conv.jorg_position( 3 ) ).toBe( 4 );

            expect( conv.position( 5 ) ).toBe( 5 );
            expect( conv.line( 5 ) ).toBe( 2 );
            expect( conv.column( 5 ) ).toBe( 0 );
            expect( conv.jorg_position( 5 ) ).toBe( 5 );

            expect( conv.position( 8 ) ).toBe( 8 );
            expect( conv.line( 8 ) ).toBe( 2 );
            expect( conv.column( 8 ) ).toBe( 3 );
            expect( conv.jorg_position( 8 ) ).toBe( 8 );

            expect( conv.position( 9 ) ).toBe( 10 );
            expect( conv.line( 9 ) ).toBe( 3 );
            expect( conv.column( 9 ) ).toBe( 0 );
            expect( conv.jorg_position( 10 ) ).toBe( 9 );

            expect( conv.jorg_position( 3 ) ).toBe( 4 );
            expect( conv.jorg_position( 4 ) ).toBe( -1 );
        } );

        test( "emoji text", () => {

            // "😄\n👉🏿\n👨‍👦\n" -> [ '😄', '\n', '👉', '🏿', '\n', '👨', '‍', '👦', '\n']
            // "😄".split("") -> [ '\ud83d', '\ude04' ]
            // "👉".split("") -> [ '\ud83d', '\udc49' ]
            // "🏿".split("") -> [ '\ud83c', '\udfff' ]
            // "👨".split("") -> [ '\ud83d', '\udc68' ]
            // "‍".split("") -> [ '‍' ]  u+200d (ZERO WIDTH JOINER)
            // "👦".split("") -> [ '\ud83d', '\udc66' ]

            const conv = new PositionConverter( "😄\n👉🏿\n👨‍👦\n" );

            expect( conv.jorg_pos_upper ).toBe( 10 );
            expect( conv.text_pos_upper ).toBe( 14 );

            expect( conv.position( 2 ) ).toBe( 2 );
            expect( conv.line( 2 ) ).toBe( 1 );
            expect( conv.column( 2 ) ).toBe( 2 );
            expect( conv.jorg_position( 2 ) ).toBe( 2 );

            expect( conv.position( 5 ) ).toBe( 7 );
            expect( conv.line( 5 ) ).toBe( 2 );
            expect( conv.column( 5 ) ).toBe( 4 );
            expect( conv.jorg_position( 7 ) ).toBe( 5 );

            expect( conv.position( 9 ) ).toBe( 13 );
            expect( conv.line( 9 ) ).toBe( 3 );
            expect( conv.column( 9 ) ).toBe( 5 );
            expect( conv.jorg_position( 13 ) ).toBe( 9 );

            expect( conv.position( 10 ) ).toBe( 14 );
            expect( conv.line( 10 ) ).toBe( 4 );
            expect( conv.column( 10 ) ).toBe( 0 );
            expect( conv.jorg_position( 14 ) ).toBe( 10 );

            expect( conv.jorg_position( 1 ) ).toBe( -1 );
        } );

    } );

} );
