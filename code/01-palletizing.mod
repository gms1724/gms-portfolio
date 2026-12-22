! Portfolio illustration for Gopika Meena S
! ABB IRB 1200 palletizing — reconstructed from the project description.
! Not employer source and not a production cell program.

MODULE PalletPattern
    CONST robtarget pick:=[[450,0,180],[0,0,1,0],[0,0,0,0],[9E9,9E9,9E9,9E9,9E9,9E9]];
    CONST num cols:=3;
    CONST num rows:=3;
    CONST num pitchX:=120;
    CONST num pitchY:=90;
    PERS num placed:=0;

    PROC main()
        FOR r FROM 1 TO rows DO
            FOR c FROM 1 TO cols DO
                MoveL Offs(pick,(c-1)*pitchX,(r-1)*pitchY,80),v200,z10,tool0;
                MoveL Offs(pick,(c-1)*pitchX,(r-1)*pitchY,0),v100,fine,tool0;
                ! Close gripper, then retreat. Collision check belongs in RobotStudio first.
                placed:=placed+1;
                MoveL Offs(pick,(c-1)*pitchX,(r-1)*pitchY,80),v200,z10,tool0;
            ENDFOR
        ENDFOR
    ENDPROC
ENDMODULE
