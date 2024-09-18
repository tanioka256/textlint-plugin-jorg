import { create_jorg_object } from "../src/jorg_conv";


describe( "jorg_conv module", () => {

    describe( "create_jorg_object function", () => {

        test( "empty text", async () => {

            const jo = await create_jorg_object( "" );

            expect( jo.typetag ).toBe( "org-element-node/org-data" );
        } );

        test( "empty file", async () => {

            const jo = await create_jorg_object( "", "test/res/empty.org" );

            expect( jo.typetag ).toBe( "org-element-node/org-data" );
        } );

    } );

} );
