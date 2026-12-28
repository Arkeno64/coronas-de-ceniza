"""Valdmora · unidades a pie. Blender 4.2+.
Run: blender -b -P FACCTION.py -- /path/to/FACCTION.glb [--renders /path/to/renders]
All figures stand at their own origin. Shields are independent root objects.
The GLB names of the palm empties are intentionally repeated for each figure.
"""
import bpy, math, random, os, sys, base64, zlib, json, struct
from mathutils import Vector, Matrix, noise
from math import sin,cos,pi,sqrt
import numpy as np
F='troll'
HEAD='c-oYmZMO8ft(+(H`YiFA8jDwcdj3;LJq3{J<JdQeSK@0QZ*{9B5(ElWg@69@pZ|FNdRm>O_wl?>S$(eYhky7!WAAsBchx?}sDH{|<87rpW0tm_-QW4Y{`m6V=i7SerItNst<%@<)kYt)l{NKmZ}au~r}gP?Yh})HE+4P1(Py_c>XR4G=N;=EPa932*tvMWbIm>G`}SGibMY*@zGDvEqkch)tNYSrqwDr-sqgmHyVqG;)wjH(tb6P2owfL5hVCnVy8dH(+T3fGN1qYb*HUV4W$0P$o|m`r>Wk)jO5bhiN5ti?{&GCKKJ{7SoxZ%3celoq;vt;t^}~Bv`Z9fIt1B;`RrlT2nx&Muy0u*vkFK=(?7X@TefZYnEP5<^uKe-(^{c+Ra;{xl+<Y&ybK_;bt(LsL=t=4|>W991NHZ_jOVBeOLl0}#x#H_r>vgqPFTd9F-l{%P-(3nXX0&#0e(0C<UG!Aq%k|;o(IZ-==|k^#uR2OuTYp>infcoHDo^V?3cZ8;?YnfAUDb`veb$`bffhtv&v^7wbzR;(ccnYpT6_KVn%z@RLErG`k?J>{>vcn|YweY-m9o#*&)%O>w?627SFAcMO#RinChw!(HOpG;S{vFNdVX<v)BDj1ex6$O{e{c5g!cQ+_nG?CaW2;yT#r`0?z`1d^Kw0rspnj@khCuR?AGjhm-=$8=4YIn*K=oM?7j6;YRk*DVHeM-zxu-R`f|OOXX!z{MNg~W->(1Mw6yh`svdaHuisT~uW3=dOUuDOUQwWGS8q0Uzx!PaT&q_5OTShBA%DCUN7Kgc`fUAsy!k%$-n8gvySx3>dmry=L>m3BxVS!Sx%%i2^*D3GwwD*A?Y&mJS9ks4s%_1xN04{^3_a&ZpYnFy#E2!UEuqcAE1%=;x7GHuc<j$?JjSzM^)hs=Hi_O#+`3-EX0Ix|^!E!@t@o|H(e#7%33Nlt@*z~|)_RXXIjVNRqaaol8g97IGaq_9TmMNLXP-c;prVKVylmW-U#}216*%kWx!gss$E2mef>11aPrT4loZ4}UdRl@d0_{uq)B0R`gC}5UWh+**VIKwjC%5dY|E@(iv~RU#TR9J3_cOJ|YQHbOut4;wrL|Y<eC6eOY#bGJYa`ECH`*~pTdQk-E579AS}WQ|<53`0NYMWt*X#8vz)bBi1+%B-p4ZbEIwi`y;Y#5|JCs1CoujxKM}-!=B7nZCaxTQGR}9nnq35$%x#w~RCT$O5hgNgm{qDL0Jy*Rwt&E8D3Kx$;`cM?^ygRP0dMA2OEG+GtH=<?HpJ^dZZobYZk12&?_B%g;bzA?cMISZ&%5+zK{Ocdjj?0T)8fS0Oy+1ADjiTbzGto5)J^AhW-`n8q(fZO}uKDG&48FcJ{f^vn+Ll^m`Zs+--}js%+`TN(T}Q8H-B*V&ZDXRbAD!0a<b-{EH00&OFOAbgt1LtH>U!Ne4fMx~;TdZ6oz?qRk@-De&a<g|Y9|!7cWzp}B<)QS1O>b@Tf8_eobj;mwAH>-O50fbd+YSnx5ni!xyY+@MN3kv*1uiHRv{+oJG6K1dsj$pI^(p(b)G3g<->C*&_B^>J7@7ZH?<CR@bI4WP`qpBUzM{+zgqu`?rQ1Xz3~AA!H2N1hQ8L<FKyw%kJn+``dxThVT~ZAf3C=r3(tqCmXF?{&h8oMRb$~P3~IGK?Y=yny;_azdz~vMXl%tDU8|SLBGBcN*Q_&I&*}H_@o=Q+^w<QK%usX|ZhiOG!yWC7tE)}`trI;)9WQswcO3wF2YR&HqAk`fPrv95Ye{S(Z_9|OKOx*GwAU}e(iyE6+SzAB>P+wSmkMQCIm#yc>+gRno1K)XeHm6!{-|$J`cp_FPRP=4*0az%(if~q50`cl=~3sny(^!H%qhtu<%~MHsosNLvChe^q{vHO;eo(5h`ajp^YjK=t0)oDo$AnvwY!w@=qOrFsq*LRo*D;?UZ7s?w{x_QwLi!!bPUJk%7eNV>Cn#ALyLp{ZKP&;-b!TKd3VZWm8j@RX_LJq6|wRrF+$6P=d82Zcdv8Pc|jpp`2xN+yn-EPwW52?>xt7%If)L;x?<(CL>2LsH|cSF>8+9s6$g5pMC4p~g^i$Z*IB6J!0%2;pz>v{Bt05Mt@G`A;^g@{1tw)hUateB=}~fmC{HMU_xc<CDrK3QBQLL45~E-D?(uN0t<0`<)+w#fJJrFoM&v1+aco7s%yu&k0{WxSvK^LstXwTxf`oqAQdv>s$5)bnMe*Hra*XfW70dL@_2K#f^?dtQZnW9TtfvUs94dN5+RutJKCIVY+M7)Y#G|)ImGQ5ClqVj(e)D3T=m+d~Y(G9NQr@N3lmgV3-jhWu-B$!t9+x|BY8@z&HsuS-+?Fp_4yS#hU+SXgW_b$a3Xh8Wto<yF7I~oljo_o5>z%KK=R}j+DK|mZM$$T`0McR`QJd&{^guW-bYf{0<lXD>=}8ej$4xR>O+{~A0ix*-PmakhP#N<Ol8e8+arElnS{zz8YH1<qmrqu3%U7@0p!CeQt9KXAPJ2c>hKx$t$}KOnuk|=}kNN?sJ8HZ;A9hU#5>L4eU#^3i2(G{46god%k&zQnYf4#Mu3N$ix#Qpmw;5M&DmDFBofzl4S@+u9`a>NZ4@X??I(@!Yac4<rsm1k+3`cjv)9W|O)Ta_O_(uJd`0c8$^~Myz2g{VJ^&k~VsYz8x-fEmZt*=-8rFE|`l>v8BWllo0Ub8oyqKY0PMUYaOevb>C4N55W&y;DYo`@$$!o~|>r{=2B_E!ki=8VGXq)Dm>BlXqlyBRjwtrm_Vy*@!d*4HbqZ;F{5>dL%s%uoc>E>kqu*X?}q`boOcMhsQ#aBVX=6)DH{u?n5%*-gT){!OnJh$3T_UW4A}LpG~iFW$UvjuM+SzV4=(97g~edbk7?Urpd=zbIAE^5dSo=~y~CZgdCAEb@9ze?6&9(3>+)OQi`a;<Th$pl``_M`@voSod}_6(A2qkx90=M(j9kKD`P(POW>=7Xl980*UJepjkJ~&`%^k-d;el<FwnFD>JPJm1U9O`rK7u)yD4kq|)LdAm|8GiK5q>2`YF?Bgfa~R3wfxOY4HVx9iZmd4jg^!x_X`scbc_)(Ug+t{<k*;CokHt~X2Y)|qjU2o5MMQDtH;m_j|7y<V9fiK+?ZaE|nVR2091s{WRR`jQ45P@GL_`Q(n(yV%B!RGHU!bV?&s&^OYz@08a=(;21!qO?K@NNyUcd#w<i|4KGWz(8H+o+4;xMSX?cqk?ad4Jx+i)?(Kb@Q%io)ybldh=)h@z#1o&zBw)_{9w1~f715K%0_p^15pX1g|C<A>y_H+l;fb%iR0hj$+Gm)!6B&Z%PlWR1s}yb)(TaUKcKNPL8!D7Z<_Y7=2iQFhA9cvGj90_%Iow>SrXnhgBn%AR*|a`dG7<L1da-@N5z<nPr+ITg_gdy(}*8HzNJmCq;QcNasB(3ay&p2ooysZ`{vksS)fQ%joJqB1iOL@fYodiDfO!@fur;*wPAF|zbDC89i^AczS1k=dJZOqZ4$S)ocfCJ`cg$x3qP5vaJl|eTU2X}<ieM0XDM<5EGSHVwWW@9g?63dFLhfkf8CEFJGFGr%Gf9&Ns@Nx`;%pl>WW({L)$ZV4@;6K{gBo@zMOTVeOD+A+m|FOg`o&h_Rc5FvwgG^3%hp`>0<e-{^=x@D%Q*MRVa(K00zKG{^s8AI-A&~jWfk(hJrxd<b7nL7Yx%a>aDX=ltELc<;&+F?3H++qsTeBmZ`o$fkaPZK0gPhBCukgvYY`<mfx@CK;o!)ql9hx1C+HY`c=vV@MV2K{|k^-JA(UET=^CcS)=lnrmf8}6)#`Kz{@t(m+l)q6uk6Ise6@^l=Jkv%U*?}O+?PP+dxnBE62qZiXl@fc8*Cc^Gx%U>S#@qQ?+_tp7zHBP^`E(?%Hu(<|V0o`sw-O^(ys-l^s<+HeMbXnKqsZU*5|Xdp1~D1H({AJuAQSeL$O98-YQ01x%w)is?EczVcMtvGZuDELu5Be*)Ml*#JuQv(w{c?-b&ZvmKpdb;iosBv$jMI$nT8F9oiGYWMf+?9-iUo3MxPky+!*2gNm*T2^?RcL2PNt+`#}=rKJ2l3Fa~9-1TspbHOWG|=EllX-jkXrOH`-G{tg>4(dPa&znj&ZH=zq^{?+&R!G&`5#6Um#R~!qV<-Pe2xzR2jEg9(c9N1IA5*XRm{@%R00xcB&nPZT}n1RteYZ(w!O+A27Qe^&euP5T&QC~S$#Qa-oyE;EcG7vN*T2ZDe?4N^bvV=B?bVxQz!U`Pfqknj{>mhV#q2iqD_(rLcj`d9O62|fiwKu7o~_wDW&ZFdu=>(T0uHaz_a%O1F5L}?00v0GKj|m0A_<h-A%s$nw4DWd1!^SeLxjeYEIj=%X8Ui3BMn#@>NH=UXOHwdanZuH4@BMkxZ#~H!PxOMD<Q6=f!->Mk`$LHBRl!mh{6p{u?Q&4j=D21q7`Jo#gbb%KiBjlurSTw6vb;O2HP?n0@->qE|pvAXr)m$}GP22T8)B@KkQwd%_X~K%lpmhRGXnqV8UAkM5jeVEJl8N^sg0gdYWv>|ZocqT<F;zI`wm5Mt7nd-KW=bzqW3E+EBIT9QsHG}83jJ>I<m0Bway<$Nx0WbX8nbl}}(tD{%@L%&gfyaU2lI-}qK()Y3+@2;VDxCwcb1E=}1h`^m=MaOk6oI(vusjLOHE(i{Eqqkq!wd2G~YV?;Jgw8-DsuiS|qlV=$-y3fgl2&mb<b2DcUKN}!r%|Fsnb%K+0Z^Ak8Fs(_F)FTON-MowEEddLN9_XO)ve{W9VCI3oa4Uw2k@T_t>f9KW<AHHfo(ndMOhX%K$Ts|xb*<|fY)tMg0prdU$20hKY-%f@L#9H8PA`(OACRH=QAQ#q<Won9~5=<!Mc8)T#Z6%@x<t{#sgHC2)t(3+j;|s*Ov8(*R+D(ya9b3$4;YSX#powB)MXmzr}fR0$&XO(n~sMwvPI0OzPqEa_CxA3oakt^|c{55a?DEK-rtDf&D3q?d10>Ist}6wqH0X+)o=skG8V+$$Im|t~x^$CjdWnoW<s8bhEU*z%lk+L4)p<;-lVT1q;mYryV@$c2zA)-+t%w6_B+`^sk%l&~@7&%6gCVa`O2R_y(D{?j*L~LvU660cjrJ2hde#1r>t#NjS74bdbNK-~?aazSlho9cS?ECD3Q5DATd$yGU40J7sg0@wixiBtE)yxh!}Bma2bk3TPc~q=Y(G_SehMPj!{wLBrzU(wR&!ecYbo`<JdKOV$&p0E_iY7$%Uak!4VRU#;k)Q<c^V{n)#I--ob6Px57d-d;$dyHh~!^V=ztUb0sZ{CQG+3J9G=N()tqZT4z>02rY5kKUf%Nybjy&Ze750x*9QE}i<Id%ESF_pkavAFLmywc4T~p<goeMcUVkvhKt`ou?E0R4Z}=LMCTHJCaYM)et97p?OB*mP2lT$3Cc3qXD8YaaxdM#H8`s{UuYDNi&*0J1F->lvO!sHG-3BS-z{EAFubq52wGHTUS5S-vHTT<ilHFeUqLF#eU0`%O@$CRD%*LH=f>3r@274?VdZ;FnYA)SMnWbM(PJ}`cd%JICS~n2gO_aup!DudU9I*dUfY=@Y?~l!;Xx6Nw@u&m7sO|ZF^;?8~k#S;$-tx3j`R64lrGx`04cfX`oh;^`9b%9FJs{RoCCd7$}DHkSJ81D6&A;6%|1J-&<tRM$oc=vBA>M-mP9hXDcY7B}bWg=7Mbv+FD=lmxPH{5hpeP%eU^yVSon78gt!qnsvx2dJBon<=yIKK5oemiiU`B`cIG399p^Gt7`5FLsX#GeFzd@I-nuCA`%=RF#29#WM5HKVIKIgHqfTiv{US9P<kGC8&OoeL>+}K<vc$bg6@g*j`sg5Nif*@=bYz@#}>b|4L($lW6?CaXwo8QBO<e{GC@%Z3Ia?t*DuTXx=m)%&5}EO;T`q>uppVhd)n06oyv%H8p8naqcbX~?*`ys^@|S^#DKC=ufHd^<fZ2Z#$IXZ2Np&Xl}0gv_y-KAfK-oxw{dEc#;RE$i|xt0`l0Mx6e+rguig1@YUxzc$yMP+WIYEkqV1qf+Bp#8+3Ud66Er9g$>I8|fm%6j80@Tn{o}^RLTG9ng#?ATg9V&UWvG(uLvWQr>E2b<Kd0OK((l!>Z7$-X6rYsv58;w3?AAnl`vUgZFi!%$rI7)sx*U#5lvLB*U(Vle;fx6tjo#em7_Zr`E3kwJ2{aA;+vzyLqtHswd2wN|Men_XB?1t<XW7DRAYFFgj#sY$O6P(+^1YY)Ghe=?)3!MsvpR^ZS~X6(BQ*dr(lHH(t6m_cbfO8sKH1@Os5L(6C-04v)t7^_farDu72ms8p`Z-`DG8YN1Q|dq8d9XTvFjDDsBPVsi(c`K5g=_ZVTQWGEuH~b_d*fdg&y#&16X<VPxS&RT9b{V52ZNNcj-F=HKhik=L{F%W52;h+hl?Szn=X;fK7)l5`q%fS3m%MGicaz%Wu~DW}Pj-tfb>CZQD)?^O#WBoykCv;W!~>{<^DF9Pk{0cROL}BQE;H*Xkfp8!}gvrj%)bpEoA!$?`YF0P%Z!Ep$!{NUT%JD200ffytcO?KaRZ;80-Uu-@`|C{C~i^$$sg`~v`;fjW8?QtdBl0;ngDwe%Ejhmq!Xqm>Mw>d8u=10`wkk%z23e_pqn;~WX3#m?G0={D5}MaTXC13jh<@C8tG($0q_545Mjes0lT0I1^VFDfv;pj<dJ^k`KYa1v%y3lv@fg)_Lv@dp|Mhk(GOjPk|>D4K<;nfx%hjzi0zJwqoQ2r_bJ`l~%V*%vM-a7*BL>2U5zJJUMR@!NqM$%Z4QJyg7I;lP0XX|5>HR4|D~26k?L6t|@&i=#$=gKk7+`Mf_xV}-ssX;-}@srmh&rUmM(4*J+Cio<-o;?S2f7Pc@2ANAZ+DYs724VMkDMp3=O8uX#Y9~7gR`q69rylbsM-ZgKJI?Z2KXt9IO!vei6L?}t1R{Ce0BJr?EfdGuaUTI_aWkWmy1JO<!m+93ADoO}JQ=bHcAGkv#c~0wekUI>~gzVL!;=M0R$KeLfr&fJO@)JA#=EAu^=PuYzBu-lD-mu@ctS}M$uL9>Q?w+HUAWY|J1|CZ?2mghFb=`FiRs*G%#s??h`SF9iSCtLvz3<)da3kk8XXYlU4ZQ22=g4B}dAahQhtrd1nw<<@LM6-CK;&O_408-VG1XWf*+blhp{vn=$Isp%G8>hord+yF1)6vazE@D_aUTB5KWwnIw2I;b=%qzTP<u2p3dr8#rO+^Z6^s;DA_E$nO2APK0{0VZjbe(;s$<cl>a*1Na{dKtRpD_*7}kNsp*Lt%&TqAuX*Y<VExX<1NGe<uR%t**MFK?6r#YBE>jUCm2;IcsaezEl@B?Tz$<SI7$Opf*v%fg8Ze;P%pzmswESasrq!|=xTJq#@BQjmu;KZt`g?BR+v#7KUC|?yf^7^-XxoIUrSc%2TGpR%cC~fx;tSrn82at3(zhBpIJ((o&BqJMKU>z?nvFO{YUhIwDdr4L!fT!0#IdGlhJbf~rhi>}%*lCKVFZ*(tRub9X1J~-&mv<wg@%q4-jr<#=>R;nnr@Zw8L?Ot#`BEz{Vbgk4ILqE66))@u5?jMrL?oRGu*l(J-o?h@@xs#7YS(`l+53edL&|@d)P@Upal;%uFn+&j(9oQ<{+A+7lo|_um(~K1;!PrGqp?sYcRX^pKvd!R=}pu74=#2Epm^c_z)rZKPD{b>5BRMImPJwK57l0NO^-MzKF?o!p0IRrbd|m2aq!_*R+Ye+Y|{-INNwZ$r_$1n|D_CQuP@m1TKx~TMXVm}64>B|SvffaOM`-G{^3sx0sxwSRp?wgaL)B3@>mdFScfB{#pbA}pv><_Q7b$Fcv5ssGF)lrG+sY@jkA4b=a%GQQz5O7Yoqhi6iYf*TK4mN00CQz{h@bR;tj&^)m@?=d2Sbm3;nV<@n+I1;djTsHc`C2{soo1o}kP+_$nrP77xHt;mj@h4k!%bL!0{|k;s;4;rocYxs75VVWtefhinG8M?nA09n@A6QdJD-kbw1@#@9gA@zCH@x{;kf0bUA?3_50d5!nP=?!Lo2p`^VPGY2Dem_D^7rv4b6po6P)giI})Ni=Cm5FoREnCR<X#xPu##22UR$^l6qVUlMUdLf(v+bBdoU+wddv(k2f$C-62>|O0*4r+s%J%563VN#coV&8={Tr-y$Ic0tTM6m@lGbyS9*458}yG*M>cm3VLT;6n4i^v1=19B~sd4ios`2{<N2l+Q)16#zqfpTL;BUpdMk1#SujyocC*n7JoHhy%-Pr7*)JB&H~fSy_=&OkH|K#0hkvL#4Qn~VU+_pT)52C?&$74$<|eCP`C%U&c&J)eOd#_LC>DBFLI-Un)>&t9lBGwN0S2}Kw@3+;z5_|UxGK*S~hCREYc&@ARc6iS*MKNxbjQq%EKli5<r=O&f-ICviPNcICn3@+ATi;@B+EV<EPnswM@0E$p}cb?o3gBQg$#JDko;An<BSc$&9T&kB78SPG*1})VH6B5YMYSX5LWZ}yR1`QyXUfQ{LXhLw;c_;mp>hy+bFHbsaAV8rdv1|=6jq~r9^-wKx(2ji%P(#(7iWlB%1Wwf=2zaWyhWGmAmkL~O@c%HYS*|8SQAtEeV5ZeWuk?p7<P|}#Pe@LTsYU4yL*NMv-<ty9Q5od;8x%;Fhn{$WQ4#r|k`=<1iDow;9t2@vLOsTQ7~r}a5H=GHyAKWnN_)_cLALf~^8+N8@(1lf%Usg3rw~Q->=yFz6RF!&xc>Nj<kIl|&}g)CK5?H8Pday!yiZ}^jH@7?x@(M_q*LAyKC+Tgx<R*3AF66vK_J4~cnuEfkVbEC^@VznU?eoWY98;9bzgJPX${Yv&yM_0E0#YzUr!NAFPPP<H13bLIGv(e07~Fymu#{(R4t3$^>O#1$`Rw-@Tu#BL^=RqeA=g!lX1LrByElcHw(`P=%RRh+Ln5C0VGFwpxHhEkmL3tnbWC2X!ofrn{(SukpMswLDJWEutPo8z$c(6!m;b-klo8+tv0ir+JQGz64Kr0E=-|IIBY>JdTG{uyd-3Y56uGYM!kgi`J|~JBZv}EiTdkxOb|w>yW3rOy+;uOe-L6oriRYfNFzJtalE`u4o?`O`F}I}*Qq&OdE!f+%JfJhw<c++BYywG18^+Sw!Mp|0zuPwfcH{Ue9-{E`Nzn$z&c`|R@b83O8>MQ#cDqCT?+r%|2W$)K=(ocq~@;|3D>nt;po0Szx0P7Uf_oMV!ur8KtEpl)DORLHUMqV4!le6@oDO|l2-d41Aa5A8rql7iB1odr6Ge4+5_99uC75co`3wiA$~5pij{t3bg6V9oosYBACQS;!7G&0T)WJdXHl=%Iykj+(@_z@-*590=V6EwpJ1KQB}(C*w$j7vL5dnZDw^}GBDiPwT6e)zDRdN<zVU7zzk&4ySQ{~!U7)R6h*zK5<%OY#P#Hv_{s}_0b$QenT6$3mSSCF}9q@@8+0I0;4pXH2ea$CMe%LI?wPLlh0O+ZrtNApg1zo{}4Mjojho%L&0a-{EAblmH#QI4B<z1?c#tz6eszW^#U%W^$c-_s&Z){XmG!V)4_CF?)PH6rq=@5XV<HQ7OVLR&oaiT<POV3(c1vH|yj{!Cu&Q<AX4Y5spxi=pyQ_k)P(UnCGyNMXGTtHH$E1g$zODyZ|CtG9l&>-cFD5DDICXgI#68-p8=nS_$U8U0V(aoLfr`dqbTI?Qa$gr5`ML#%{yPOrHUySfU<pVs2c;^l|4Y9c~$S8l%gd$Y`d;L!X-VYw3G29ui8441f2;8@j$Z)KJotV#8zkSkwfi5eKnrj?qN}C*j<xLKtZNa0ww+-ulpw*%X^lihmf~5xSPlvz?d4>g}z*OT(F}2XLKHL-xS#-D9CXGzeaD4Es3-x4ksJyus4+j1WvHfJZDgw1}jI#4gLe#b3$tuf5uylX+0zZNnp!iPV{U-$7FI`<70{cCkSYUHnc~%u&d~m_&;YDbr(zx(XCq)5ufoai4aGkX*Hhq`{?spLb#F9}olNePW>Xlp_)UufX6$#BU`-!|y*PKT;<JnCbABY-!?>mAHI`Ib%u3vbkP1+zz{jf#*h=ScRP%X#!^7v;9s?Pw!D1WWT=@5lHDe}(DFLv7-(G2|4NTM<5C@+BGZt}EXO3;toh)=vS!7IJIz_(~|c!9kH3OWqvYW7c-$vt{aydh!mmw_Vjkj>Zl`Qz?0@I|0x&bNQYB&9{U`|eMM&C$mB)7?UgyZ{wOWX>;2Td(|=R)}fEV6^vef<ua!U!^dTyFbyMSJ3XDJ)J5q5SL|f?rSpVeJp^jh=9Qipn^rHwCGsJH0WAX>J55`-tu;;bSrhjFuHscE>9lmAkB0^3!IuB1zvMc11%@e+NZrYFr}y5-8@QUwnt90!9gRRn5NW|r_Or2`apPOkC5Dz7NoicZRiW6hdOHnPhHO)ruB=s^^-FqWSE=$99>tITp(%#U6yKLDB#hZg+c|(M@RMd<eJ{iw4SBoj&a;J^pKD;Z3G~Jt;0-ZgP^)8*R%m`DC%nCA?@hLVdie1&VYac6q%g~rb=7s@;}f@so+Bm4Amq%>x<tFd|jw;EC>Xiam{82kGt>nwU0pvy_zh!8i`WH5`a|x$)E>;1I`Yl$o*|6h~MVD0^;PaFIGKla#7b&hq=@dr=myxJTH*aJ0seZJqdL-H|rjF^;oS$QwPNW+sPca^Yr-9Y(*qBw2cy+Sdr2pW^GZh8nb>vuD@^0p4R1ZCebh$UiK9|-3wUGqe>wzr}J`Q`)heIabnSPLwf=|;*<^w@t_agkx`crvLe1V#juvIgzP2^DTt%Li-WGFcE4F-8|MW$S8*%M)X=Yt>XykDOSrt@Ct3ru?Q|T^aBV<T0eGUNyg!?j1_iTNcwl>v*s*%DwYon>lQ_Q|VM8abC<<JNc4Hlbv%+IKpO2eGPVRQlq@VLfEA6G8Qf9c}PkwB{PO~03)Mu@)f8pfvEUb8sRj17YBjQ11-Y%g6Q8WFlmxki1QNs=E6A?!tlzbu;U+A1$_V|DB?M-iO(jl*KPyX0BfIVn>J{e<L%<%P!?Ns*Pi+d5ND}IuwDA4%FBU1pyEp&6D7YE?A%nl+1f5t-kdD`n>;7Zi})%<KKXL`&lkbRhAdY@FA(6ADXqn_8hKwJR==d_N$tW*X&(|bEEupvm57b(FFb-1HYSfadNEz&ZWhtvzu6H*Wb$E}%`@LPC89VUjno0Ya^EV*Je7wnkvhUi_Z9wG~rn!94?{TW0WkQ}4>+1MbND7HXRte}Kvk8b8~Flsa1nY58liR|R11%x=rYN(m2U1|brckyNT1m{q^5H-*}+i^MM?1l&n#!o0;t0VS=hWC-`A=c4LEjGGn4iU<^eXMQBV9gOi#RF*(;v^ur3-u_crWX&LOF{3Ag$jAq9ai3>Ghu$oMuG$GRzIjEx}FQq7)6oTq)sRh@WcEH*{QY@bT>4J^Jd|kiUDc_cfjw9CO0Jr1q?8RHMiX*8cNm`3ZhJ_sB4Vd4!4dXXQz18kAdJnE~?SZ_^>wLNag8wM8^p%QPptdaNQzcNTy1N@1B|g-z-b9GWQ1JF;uZ3Ifb&?#!K{)$P6w$O%JLY)6u?Uog^p$*Mc&HFHMc=_V4GwM#6R_vYQ;QSR<%BI*yTUS^}jo+-^T9tghfNLHN01CH?Qk*>8o<le%oMCI6y^u6(X|cH7N)q9kDISz)%5Fy#b0k3{HuG)pnTfzcE%3Pl1WM)*nPRz3cDU?z&>5!rWtcf9*X3g@dy+Ccbd3x4I6!FQg>i_OIhKt(af?*pp`>IMIHrO7}{kZ+&+;%R7g2Qz@4IK>Dk`Xg;PUOaSqZxA#jAUYJzpAkqyB<gI9#h(O_g4EctTc5I`R4n{cUQWoY`d@rHrxjKE{xou0wGeVq{};Mi-r8=Xk-h1!=Y4audN9CH@Lg1}S+WsDu-(`eK8)C50|G3JBb|iz{0H@;wSw=!u`UXxf>rD^TBGjq2AUi@1f%oyXj*7_@u#=T%5nWVCBU^M9({NJhBfx1s3$LXlU>Ju4Z=R?T#Z6#nWGvVLdsP*jXaoJvehW5@d=>C>s&0lO8AsvKo-U7wCE8P$>*T543Go%w_slSYI^H{OdVEenpn_+Mkug}jd#&3o@6EO+;sW=glY}Qi{=dUobYd<Tlo0CCW5k?cC83lW<X_g9d_{>+i(M`#ajo^qF;`u%l&pxCWF-bqTkirVdZGJBdySsBQV{@u#q5q(7$ChZc|a!r*#m>n>QQ@Ks2{ehe0?uL#m$=@^On1I;r)Mhe+go)sT1Uy@oD&;t;TmHp4snDzy?{zeokL^|0dAZK(evPO}Y`_L}pw+ow<?wO_P8p}WmY`z&r-5LhB<1TjYB*pQWf@;HuCbS5yq*YPnRk!(BUGdvUDIRuLrM1TJjnH7!%K2wmWC~=(wz^6lUN9`4nVqzme=e&}-ed4&~+oA`l{3g!`i-<70g6g&X-j=bQ=Wxb8Ko8i2ztRHlJr|w5#|lwsg}?;JWt$cKet1|l=Zj*i(42JwfwkgBo}vXYqe9doM}_0_zW&e|Dh+#DD8P0}9BU*<l)N~nbtjBKoda;$Du_#F=|SeO`2;Cz*5>|)Bw24VQ64jq%*AWt(*fgWqfKE|;Yb`3&k~b=H;w2hj_G^aE2u&;y$>BOicwRF;~n`XOR74{L%8jYioq2BeZzdaKfOecSMM0nMPy#v`~zwhg~#%QMc3oX9#z?A`q7Z-yn{}v8862eZrQ2E)QW&Kz>w*C<Nfdf=FMgj@QmoHCSSgq=)qsUi6joQs?1av>ub{>U>zL6c1cX58W)sUQ9kww3p~y84fv7^ocwFkfUs?p)HS^mAkh{$XcL&AM^z6{K%E%K*G+gg;0M$ete)~<A`8L?jTA1e6e;|{LY7jU@@W~(dsM31fdEDtJn4HLg!mW}mh=xDrhfK+Q?$^To8aS=7&UuD+jdEW03fvZ?F4)3+=8c2{m6QVhG+xQz)RN!jziE3P&p!9Vv(5fsI~=sxl0bMaP!%M>~!5TogT!ya9lYx&WoB4T`#S$^XTY_RDYY@IM3zNeI)9qC+!R?6v68bcHjHLuZ-f97Jrgjk-9b<5oyY|*ltj&@$hW?r18OcCNxm!W8a$1S#PuLwV>r2rVG9q>z!4C+;qt9DO6X=gwc`Y?OTS3_?i>q*q_q1TiAwtxgbg)C;`oOv9(?wOOvEPv*7cccMpbu&A><2X9IFT77SPF_w=FVV0OlXh)&aMTa`EY<UjAe!*Ez;rtNZneFLcH#m|7FHp=DZhrs^6@1CAychX%cHuHLN9m9OMAI8tOpkNr_ZTIa_)Jz-a;;VM3>+}t_Z5q~-mHDzH0k1dwIM2HSn$%WW#odQPUAKn?)E=8T?o4aSBC0^f`wUcpy0!EnXJAKlj65G`{>=um=^k4wR;?k{xJyU5yZz_rch>|W5lB&Ia>T=_j^EC)Nsk{<%K8B0foBRftZ<VuVog+WEHdE3a3lmO#;lSo|H7cgeW-z8q&&wsS8s=>K9{xj$NjZ%=D~a@7rw?x7@!_wI{H56*^z5B`zzsk7p}ns4eX$P9V6h7?PcvCM_5u$u_0Aj2SZpdD}okMWW>j4NI$n4oy`rkA67c%zhu0pb%E0fE>9VBNSn}?L2J3CcJXq>#-v%Hnb#xCgcOGuWcCc2@VuZAY^|&J#~MuWz2aiQAr_a1d~?_hu?BokZw>)F-IC{rFWhWfK+Vi?zs~Jb#43k#L=RiJ0`r69xBVb$-Conw>9ACiak=bsp#_NP=|~e*GobJhQ`Fxd0&gQMpdly=N1+6~$q!)vN1s*O?w96pznz=`TJJJtHiPB{!^AEHJzLOi!Sx<I4>&77YW*9AG!s(cxB}28ETd*W8c3>9G}7rUc4KC+ewICWlB|i-m#cvu-WtBVp$i}sK?uA_N)M}T(qOm;_szW=!o2sg^4kaL07h-^clF~a$m;{ud(N)i#Y!G*PLiXzq8&l@i?iOn9tJOTs)}gn#2m!c_yW^WN~SO!AlqJoV}E`d+e!l-9;MWK4Dm>%1}AWfJOx7(OcYVO)-Pl=M2-4801=#(lCRb#$1vt#2vB{w7XglV74x5u8vrMHffnn(q}ZuLN*u0(o@i6QHeTm;=w{wUODLcfHLZ=xucp67h6FsEX$EW?fI>3(4*<8<biwj)IA=NXm4MLMF(thWDdr#AQ1erBvSV->on#N!Ns#@E0t}nL9V`^=rxpMuHShaFLgKaAaT?0T@v|d}Xm@wp41|Rzl1kWr`*Z4U(N_XDz?|Wz#JWArN%XYmgJ4hZ*uq0Fmic7~1!hE|pSk7;zRjW@#rins5DBvXhTR#*M{QtZ>uzo0lwBW$7kq7Zyo;WV0!4?*ri>40@5Xu%6B|JQlpF(5^ePZuuz;&8yTwR|XdECx|MlvogMbSy9L-#G_UYiDz)o@Go&l=E@~F}D{qBFzOhPYD9LVpVwta`Y%6g1oYZrR+r9VX@3^^*<i4n(fX<zoIr(Fd?7bY>ZjvtyQf3wrm&8_hEhN;r-(?=`TEN8A6>|mBo*mO|v%8#*?uER+aQFV6A@XdsTMqSZrY<L`Q6jYMc^5gamk!Zo|oyk0$=9Da?SF>gbj>Q<ZsV}dze5Q1p00ILCU^S09I+(bW(Ke#?PnrR*9RBwHIwy!ZC{mFO)$2jYy;s<sRygc*&V^$PDxs6+OK~idq9p;fFkU>Y4k&svyt1>TV`*O(=&w->{pGa|{z)M%&zNj&VTlm_Fr+OYhto3n3m{m{M=nUa<2-ol{vohag667IyaA4YP4-!rf;~c;sC3dGz2wbPFVOs<eIH*>M7JgBvPsH)bG6$ceqcjc&!a<u1Uwy$-Pm+ET+sN`|M_UikiVK?NF0;$(Y@?#bB?DcJ$TP6bERKLulch+HHwA99}T@@Q(*I`ZQp6I&@`;(zc7lx8Rh4X1C0Lqkex@-kX;|Lk;y3<9+a$NJQkmymYbC`7RHkf<(H%C!Y^~<PZ`+_oxZulhqL@xmx7$bIKb(voqO-a8Uedw#+IQ8jpv}7%r`f4yja*|S-FtUt{Wz%)C7Xxaqk?%E-sX8U-=siplZsi4U^BJhltC=!$B=;B6u*i0fIyOg-a?uUJD4o1^n>(u?siDA>w*$-5Q6Q?UC*wtJ4I`5$JFpPB<h|hJ?`ne|mzg_;KPi^ZrnKDicr;lLGl7fRF2G=YyPeo?XeKiUScRzaId}Z7;kaLE6S)oH_=g*nnlavMhNl!*74LVr$#OAIO32B7ZPLDm)CO09^B|SU{Tmh;P}}*b9^~oH}{$3ftI_Kz$?Ih@ld&(Mgu6Uhb;h92A>m)kNI9oV*NIJfQB(%Hho%7mLpXaCs%7&M{~8SndLgS_{e~i2xHGU^vA)KIgJCusWFzf}O@x9`jTQ6#Yo@pB(M*(mp_fh{|MsISPhzsKGH#JKLrjCC9xHhF{cFwAdC>oApzZ73{kq;plE*ubh>Ghbf2x0X`UzP!Pyd@qH`bL=V{QNN12z;|`fv^CFMj$JITSj?QsP(!bkHH#%qt<_rU8k_4(otz+kmos%u>`~n;UgY;t=SO;6YFCe2F=UV+N9TkALl*)mIRJ%8Wn3qrUiw6cC%m`_pljQLM)Kuu<>Wb2Uu@cK3DbTjtj~8CG`~GX4dtC00Bs!G_teQUncCaZ85ar&FD@_~AV|qA6^Lj{()vZ$6PFd00Qim*ee`tt@9@vx)iSc=VEHxZHa1Ab@a)8<ho7zcTf4=PAnh!|O9DDKgq#ZE&(JG`T7TE(CUib>VpJR!wjUn&R=;`O{aiRc41DlPw<FX2U5dESLP1)EynOJ+~!3@A{lviHo?TiQj<c0e|Hv2<Kn-rQBcoS;!_Q_PJ^zF3~tDp60|M&J|C#QGrmNfC1ReY{5(VnB)3yDW3L!q;|K#0nB|Ey`&Al9o{+f2_DA`1YM+QE~bkeFy~K;_*Zp29w1yu>EcKIk>Sb-0!Kq@f%Hz4f>X`l=gDXU!JJLk5y}_9oW|K%IOw_C7wVk9qNSw!2~)+DCW^fTs1CR_E1T4d{wn&n{QB9099tMlpS%1G-{2$NnA1vjgEB?tXTo&XxzSvD#YblOIn=A}C=t8|QfJzg{&EPm~y?`W7ULY#+k?S08x1&xGoaw(EGIF({;%5CpFxEGR(8vD)|%sJNR`_-u%BYaQR-3WpaKFt#nB-No(Wfr`Y`o^r#U%`OmXShPQWICUofk+HO#Fwij1MS=YTpPR4_TFvN&W1>h^GdP>92#?7elTYJxULTQ{lb-e~5C<}aGfaqS706Oi`=x0x(<z3{^giF$iM1I1JspGGyJ-Qds~=JtG7Wp+F*IW*z4h2{wrvA7m@?yN=e9|pP$FT>rR6chPbP`gTEG7M4XZqy5BZ>!aFMX{q=+)HYT*$fh3>!Q0mlr?O#G*aedV~Q5sDfaa$RXT+`H*#g*My;5wX}YOaoeYcDxRihFk$IBmnQ5vTwX-JrS$jscldJ;R;cW=}wZ13DUrVMq9dS&Y&v%P+YQp`lICyBx`y~TFJWf4ZrLt+2;;B5ghA@Du45M>M_6NHSE%Iu!c2`eqCgWQJ^3Y3xejaVL1D+;+03nu=dHc=+86LW4mk%P9H8m;9wvmpWk?>G+$`rbd^%Ow}KwRx*jQ-e(YinWkiwu=d^mG2Mt-HoQZoSIZR6P^vHvd(2D6hrmpUrr!IzY&{gc1jD3^aob)%J*b#2YE(!Y3<3A1#x76%d-j5)U<d%*;KL3ecb9#VG!VUO(!!&BZ9{969bI-ytHgl2DEKjJi22;z1mBSn#mqi<<%p<0QB^3ibAd}26uAz4k>kit)%Nfi-p?lP@u-vlbSW5_zn2PZ_)5}6>!Z87OKY#T(THY30lytbwSlxH<RpCDNG)pjtgxnDa@0%nvzj$n#84=J90Qm%;3s20v+zLU?6$oeRo8*Ivbz@)0QFO2vEXV*^;P1w&0Z=U%B@oswdC6u&+XjvRsX^RY?s?-4MI$dp`M`PV(-RB744J1h3~ge^I*;PD+L9mkBqef`ClwPCH1D*<#)rmK$RM6wVggjUOD&Hh15&Bkv4X4#6#n;q9{@i+hRINo_u9^acEyOBxziYJ+F%i6jyQ7#-b|LTMiZzO#hNJ@bQ3nCIxt8MMH?9sCh7E&%JZA!uNZ!YL)04_LDEr7{%5k`d^r^?+R)#DD#M<H&5|V0^B%%7jJZJ0;eMr2cJ&Aih)h2LcR*`)#fx?$=#4OD{4g0{GQ!r)!@wwO`!DiN5Hgm4qQfxv!7&jaL32^qTWNE#Z3_oS<!klMFhqDw!#w+j1lVE{ot<xLfK8lT_7L2c`DXtb<OTfy<BP^63yLN^)a<tbDf8TnbKGEUF*z1fZpmiXfjz)LHXJ3>XN+lHd;yZ7<5C6C867hKruCHT_Bv4&Ps52x>Zk^vv7z{$9K|H&90e!Ak=9H2q{EKE*=+>_3UYO`D2QkEh57~$&w|xrEk@eAqt=3I_EN{BgqQ9ri6!G9Kl0c!LxI~(hVY`PGxRHnlH!<T)SrbeXqsZIMiNVzy<*ls7S4_?q<aLqETG%xE6U17b&E@2Fi6lD(hr3~^Mr;kf)Y+j9`$)aGf0g<dyssR@C?m1VjH_QbV;43;kjq!v%_Zghi{UeKXiRxZJf_!B>d(=PG*|vbxXPAz+z)4bh5-J-+3|fo%FDnloI(jLoVpu&gYxH0auA72Pkqxo3DLFq4tC4#E3DbQNZBCt)zaB&F*}!MK~jAJIyu>6CnbV&wMep*^{<jU+qA7#+?G+Ymts1Of$W-+4}<Od^CkTUVvO^f8)&%>!Ae&jDvOmC-so%TX>L9&ml_>x<$^H-{Xi$BFJtha+GW%;{!}z8G#6cXAWkvx3zHfcg&F?G9E6px8UYKW_|G{mkYs6pR3brq=M|5n+f2RHa%Doo?=MZ@H0}1Up<i^jIvO#!)Ej7qjd?TIMid&!!qgDH;F+xv`+D0k8g);UaT*-L(li<HbmM+XZt;tC(7qw>_b0W9CYEcMHn|fQq}!=bK4FLs1~&>l5P%28%$(QrF3BDe<xomAi6gX@ip#!fy1R1$^B}2Z!lUIs+6Y*WGGmo<#v%boj3$qIFP(a1r8A)zWCTsj2tY7px9H3`Zur!H$d_$D(4l7ReFdXEQe(bljxGLW&9D2#(VGmwOdPPD$X#gJ_w6EAF2-?Rx|^fDYBiseO;k3v^5|0luRj4s8oSW!ZLIC%(NpOQ}FL&A03@;M*!0nOWJ+$&O!hQ%Yxk;t8Put;bd=LgEf2PBf=_oJQbNY16Ns5&#AVl7N+~Up4sqmu)|3Od3w1fGdoq4I0N^uuj1jB9U{{`%ht3Vt}ZEvm(rjG<hQuMXNRnO_Vklpn+adCn@5<Lz6XjG5(zTTv<*e_maC?j^1@8pA8%QPEe3HHUFZ6fzQievry$L%&Bue1`~D0q*lG7f>lF8a*s$R^15;$>xab*{H%w%NuzkLpt{cRcXPOiICkn;^$Xh%iAZ_bCU#<OH)#1(<tDd&llMolh8e#&}M09{^Z1+x&hLW}I%lcrP8fGT$ThtI?G2W+|>xExqs1|^5v5PRtd0cROnQmz!2RL26cZ3;O2aHe!l>j<8aWR?xrdWbF@5NSm4BH=jrN=`g0QE{r=V&rb63K=V>^%6ljL?^8anP;vqigZcs!0wrn<5t8fki@%J6D6NZad%M=p1j2Zo-5W=ozdzrn^yQmS`s32d4uRYW0qo5t4@&8&k$RL!%0|%cQr?CIYy)qMU77IBgw3fEB90C-fRHvX7rGL^KX!jDU9gRy!`>Yo1)oFRj`kh?yZ6zy_)cl}u~8|9!p+3npwJW;vtez!Q^s50f><61g3s-Ih}c&%JZ{VTS-c`tXF99>yLAZFlmQm@?%OWKp#3Ke3{*>|4EK4jyysNNBgoAo1)_#WvQL+dTK{(E^YePt48Z$MbCUQA{-g!mTO%vsLx<7_s}?nYnJarII58kS%%qU9%TliF*ef@j3tgV3Le=_u2v+IjjfUyrp&spQ$G|jI~39uEpLzXN0ry#|qk(N*UOe6g#}_F;g{2<zWW=y6U%WnFiz*2FpjJ*eFEN7Iiytr(_X;lxW(1M$^DR1-!$v2#b>NJh4QcZY&ZEfAs`0udwWY#B;E!!0x&~Gu2g(8}Jxafqy<(X-!zm!@T34!8VKv!1RYRk3LhpHt7Apwi6vn^szSP?eNlUTkw7wI69KBa8w43>)3-%1p^SaTSQ3=LabiJPPKoF##Wyzn1St2`zx%2-A{*z;fWt61XB}K=P92bBC*vb8(>4};}H|8fM#fXr+*kDCbz*#z_J_Y$W)e9892p+vjT7)lTPSELPE(V7RK>msC*wj_!-9GuyUT7FCOim-3%bN<)U5e;u=H9K5WMVnn{rkws{P9Kvt{^fXs4fr2`tYNA+Ty@x6VFxvAVy@!Yr1s9gY04uPDrjS>GlEg=3e+(9+KGwdWUPdZE3u$^HP9(0s1p9t+nC5rqXl@elZ1%E2VOiu8pZm1$j=HC?iDhAjFig73V0z_atyBj?B0LwVv0p`$?B7`gX>)9f#FuWCSz-c5)2)sIcm>M?^FtJSQnn#@v(=Hgk7TkQ*1cX2R9|yj3M3Nz}5e<*TwxyDRQ-tuOl=TUnFy6JCh2HwL5G3HELb77V*K^h&VD7kX+`A7)GbV6AkceueuMlu9c&-s^fej(ocq+%ed6H{XH93eq5OT<e`dBlHBi2sSez&cu*Z56JwVu%YA*BeLu4bH!8hhK;A-)_H7p_;ECi>lUbh-e8H~TIeU?`87zRSe865<PLBLg|!j(5|z@ruV6ZqjeQHY6Ghe<3}|C4;3V%iZ(y?o%gR(tI<Ip&si<=G+atquUcDe>=|&@?ra-u`?U5#n3H&UZ!>U{o!7Vi|T6W#nSAUhMnVV-#IlrP%bC0=Rrk7!}H!(x0_7x^WX!~@pyhmVVUNn<H$s$LuTfc(SgF~XW?{}89nnga}L^le2fz^I>NxR7RN082S65kIX^LK0v9_PG4A}|Z+~s;Hr(6Nu8(LBKLUVbG2trC3TiTs%T=lJ<yJJbJj@&Cwor5euRS(zWU1~js-E$F8J)Dh8Oi1xTTk`k5|fvEQYEzyBD>%QQunhaD0siF@q&B}M>bi5Ct7ed)Fk+nae1{6wV9WB*Zc~4bTjNy)0+-IXNayaK5DYSowHO^osccwSY;^;Z_cJ=aXmyTPq$$TQ?>y(H<=@kQ1rGih$&d6LZd@WmB%d5CO(T0D_07hh%<QL0qyjdV#T7PEr1(6Q#?LHbkDQE9E-+Yz-2T~0Kp#f({FZXg)Yg>vRFSeEJqUCmYFIXzn@$eG#@qoR}Q^kx}FS0A18wbZC4yNU$X9VR@g)rYzorl_x+7GO`7S+yn%4{;Ysz=!y<b2A5CjO(Om17;-TB61q4d;L|%`e<MpfrgIP62R}*5lXPAG<DPy(qc!RM$qLMURH@Zz2>Fh?1)NEM-$NJX)44T=7d`b${idhbn+ru*!gBsY35mwH*RemNUd)htB*`q$U?*Iu(vrYaACiJx7b#TDf{%{|nHPuxNmUN`&MaFy&IEG=z;rSJV!U6h8`I7qLJ`u)^Jye}oA<~8C1L^ukdg<|(4NeKi!jJb9)~xV?01?hf!^{B0=C7g5peAC0J*-Uqxf~;o*X&IXfcx*Bf@TNX{|@=gmm{HUq+7u(p^@pS4c~~@q-bgLHp7yiq^Ez2hNKt{D$2lK@{k3_!bkdziE623_Dr9ggm~Bd@Br>=ep?zR5muLn6EL|Y0==>i#&`T$hM8_lLxp(R&pA=d;=@LQ_#F1WFl=6jBD(_Kc*Af~LnLJ3amW&j@x)*NK+ct!lvOyxdex2Zl<9rh@@c^liyw}s7<aIth3;tn;5j+qBm_kLMN7<;sMBH+akzY&XULgOuYTumNA1H0_aD&eWq_keU$Exmtu^N-aDS0y*0_6$h99F>@{DGJ3u6Im;ze}Vx<eI_Ia+25dLyzoGN>QOrl9ac^3el2u=O#yT=87T^R>8<k#yRB@C$Juv^+|-N+vcQAb?qYwd^;Z88#C+|F(ZXA@^jmH<4mxKKfc2-K;=K?-&~|0KI`Lj<0+t@$&J;VvRZwR*>hNfhlBOv7A4#fPW^P!Fa_8hp|l&CJGu)hTYSrXYgy3QTvJ7r2h<g+~Mj#v4nSPoK7<=GCbHvcN=PrYWK?&TzsnyTRqxUkZ#kqbMQBwdx*1s)ZQ>NZJ|&h;C#4856}gFp7#`y?fEz3k8o<jlRgJXeb}_&ax!rm2Y>#XBRwP)Rv=*W{OL&yTljit@^jYAMni#@o{RVZ%1F=<oH3c|-a8Y*nM;ch>(EF&QWUdU4-GE|UEbao%u4x9OO^pre8X&Lkv;%HL}Oa3tNQ<r&vxsmvG0U1UJ_sp_zf!mqK6!`9I8KDO8Ag_d3atLxxrGxut%{KDigfGZ8Ist$Q7owskHa*yQlh*l-7gQ*;wnbBQ+G$AOM@cJgt5DDWRy*!3bdHW-p3SvDgShglKf;BcDWfM3cAwaDteN0ro#E4vQCGTs~s8Kz5ZBN+zlzeuPKzAs6W)M}oWNv0B!aGBEEMTrnUBBP>6pMsu`({%8y*ZYTlZT}48}OoL*j5}lcGhAG)gs6Iba6<4_0x*<i_h;#Xka}n2<ar~ArD8UMgQvAx|V%~)(MkCHR$7&$s5dY^6YCwa_<yH6ojE|qF#Vg+aq-}A!=-4ZmlQUeIgDUE7Y=5GIzjNLR95~2HK*a0Vm|MgJgyq3QQ9MFy^T=d?oYUfM<}s<-LVEuklyiG>9`7D0av*KkWg~AjLo6<)ztGH02VyAon_p!E6XJZxx;$Q-54?Ldd~J)zyqNb`4}A{C1TG7XASrO6=B{aLo)_yM>VAgTUp)k@=~fI~c>ecTY^)t>T+E%`yqJ+_1V1vgQ?!Oq$axI)bU@l0>w79Geqmlb0WYmX^hEY!H(*gHN_OOkY2S(MH>!nqoar<weqXoLJ+S-;?uXgP>^vK>MyZb-8vk!*)*puV5G#25WGLry=I8K(^dLCMqSi;kh^Pf5t)8WVS005EJ-H)b#ABA@4Bv+wR*nRYRQQ1w`J^2R5+hu4Smu{&31UZahS302w$!@=Xcl0T<_s*PTpcLDe1vtmPv!t%SAenDlYIoBXJ!d=_~tK%N#w3O0^fOtoo~!$U@_8yZW)$6ho_p3aj&*dg8N3rHN$6<faNuFuzLT`HVM9U1kemKq~@#ZT)yC8P}y|EtntcC%`5hZ$;DRC=P+9bP=*mU`NR21oO0xjiSBqVDF&HP%W}CfcgwW8KJ4~0&m>Hf4e14z>^uQP623kC`@FPZ2k+^|;{ImD{Xfuyz00OWKHXG|BUEo;%}AqdoE!+JxYw>HX}ajx!t_pz`GEC~P8=yugPzGerzb01j~0UZ!N8_`XZG@f38gzAnawwj<^<f`{=Z4_BpgGjVnFG6Y4C*L&k<_RS6f;FcLh`@_KA;1bo*x#hvP$c+yyYX`mc?JD=&M6dM|SbMDmua&2hFklvfy^aI1HnR~|ooh;Uw~tp)wAN&DCm?R;n;W<(p*knIptN#8Ih`xy%X>kYST91>$rYtUlRmksBrdM@Xo@fK;?;9eD5-0vCq2qtGciw)Z=V;gig&NByhsP5ExFyRS|ku1PEoA>J1-czK=sQmNlG7Xn5=as1eVN^}A?e*IZ(`q{9<I&IeOq5`jG}4K9rn$lKo%Ta2Cn&?QX`WLFrRhwGK#vG6Y^S@PW*l^^mJK^-8|UQ!W5|f1OwzGV9=jQXSTlkmWPydzF1}KTMan*Lc|CEKq4-HQ227T2&UaL+uIaJL-mn^S42o4c1Mi>Wi58q!M_~-RcVO^2GPZ3Sa&smD=j3+-IU_tV-r3H?Q(#jDoI|RGW0Oc0D}(p;oD+pa5%Me+uzb)sV?gjAvawq-#5n(vkA(*9yt9HDp6&!QxwKpF6cO6M)@(WE1dBZ}T2iRvu+?H_LqTn!yr(6-jih9ntEbQr5r(>&uFp*C_29EoVq<@fc6OZcFPrL!IpB;Y34!hKXnJy$J8g7Wp>K49j3YCMY7#V*ZoCWPYB$I{*0zmuj`5%qVz4;xoK#4c@J&dP!e8_Cv*p}v<?L|i<yIO^x(e@enERCBvCE&NQQ$k;siO?8pZtTJ(5Ts-<0%Hm8Hu&04$PD+K-9z|%1x?_=gcs}FJXEP_ECc`aPsXj#81*ca0-OPW5wqC-h~QD!z@hgtM?$D)5nu%NVU|0(_JUOMnZeGD3oG`o%+~Ic_AldDV~KyM>4e<&DIsTXs0yP!DS#|V50N`x9aRr9xW1wV&Y&*Jzjf!#0bu_R@^$KF*obc8{pt#e-N{G<CQVbh#`|;RO_6B_;2Z@y&*{2<AfJ|5t`;@mT0JAM|a9RXlS1Vf*OWOm&Al+enhnsB-3>CH^pIC?ZA6OwsL|Kwx{@bc;-&cV-$-DP*3t~#)c$eKBvQtOJAME`u%0h0Bz(E<N_VTRyAaqejk`!aD2CUGDdXw#qK+#Pls|&(*j>Sl^qlpG35w!syVw#(sGJS%+#c9y|X*BLU7$|-IP`-Kqz#jfSPMN8wJ}LkV^PjE%Po+sMzl?h9K(1OT$NY+i9eYlL4>>nCDgPS+`Dg;z3Y|G%()iF=K$$fy@Ou^E%-HpA`f8+lbqxPjydrB$<0-G!+IFpfWlR&$x4ZjS1G>Uh(UwQ8_f)f$~jf#Xkrt1*4yX85tsK?K)6n;Ji1joye~s^DzS#AMv<+oA*Yu@VqmW>M%n*D$tbDWE_+AO!Al=mJ4P;0%GeJeQr(X*1X;J;M5*hEgbmK#;^%vtktvwuPgg>g0qyadhG+hawcS8oS*^+)A0+pB&xB3Z7Y?}e4DvW#yT&%j_o?^dGpwu$X8o*&JY-<%K6MgUCz5fe4q2v(9y$`f@ij)hKC#AjP#mCm`w`D$hrz3s(tjQNVYe=xOkb(Sn2l0H>z<C6WR)|r}ly&X8Hm0U=EA-`I|2c$Ha1{C<c5^b;?+KWWqruh41iU(m<OAm?e-4lhQcYR$$99>mHuta#0y|QHiE5B567*si5<qEK<O63EpL(WnfYb@h-pF)&U&K3}PMuRt+1FS*J%jc6K)t6LHO-;DDu`q=~$h>QkE_4x@oIix_-WP%;0SNwX6)k^?rbhK^M23%AlBn;|*y_b~*#$s$8nh$FyUS|R0Z5h!Xj`p9*X#)*Q7B;&EG!QEjHX-LoQGMEY~1w>Aq?Sa}WH394wjG2FubTg&2!@*v4=QUp$pR_QuSe7XJm*Z<YDAno3j+?FW7yN#kWas6040z5rhkkU=pz{+R@Y{OoI^P~@Z_?U#1kZ!9Razz3pi=;Z$pObAp%251QSO)1$@fA<XK_;9jw*%ubmdqaAS%HsX%p;EY@w-ufiu|4TQXf6Ca%4v;I$A9wry)~z)?N+^U^{s3az}`;Ne#-N)|%X^*^gc!$1`GNCFYo4=rzeVkL=VF3;p>Sa27BVSx?!IZbFbU`P3w$N9{YKzPnBB!#kbg19yrjf@opp_9It(hs@Y^z2aSdUPjM_$qcDi*JW7#bbVQ8rT`vNAGXCf0X;we!bueiwR>%b|*jw$pR@~Ud}pjuKHlKcyzY5eCPRjI&*wG78exbJpL15wk;XG$w^N#$wpuWbsb-$=sEUI<%u}+O(&XI?C>Bx-Hm2Jo+mEU6cs@o6M^Urub8$!TZy0qpjIN<<CA}`#x5Uf1{{QtEuj-3Iu=j)J+Kc^XTE1}^Br<X0~NCWn<`Pp>ru*wcVk|>J>X%vyU~uwkymCDU0l&ZmTgN<m|d`L&J%y(??HZCII^G0W&$wUj{;WH8v{wV%~`M@IQ0Pp2vd2dl}pdbH}M()co|0cLle#b5n}hDo~D}tlaM^VZ;f@*F7yhX2D8DVV$#VQLzC`YT^rCKx5W?}c<$+^j0a<%ASWdQ1Y|Rwn;9)9^9jD*^e{Vw6sdT^K9RsdbnH12yIYmbOP~dQu{QT#sAG^W<#*#OXDF0779(C@iD8nrlYAN67skahrWg)(dM>#?ZpgC0tW0ICb(6Gd$i>c)#6Q~9$jqGRXOHu$yeerw_Z);v)6>%m>ZvgxDDYr$vi7L<6olJa;Td7i-E)Z9#N+sVa{fT980grTG6Lf4lde+!@gNzL8V!tU7Xu`sI+V{!ui#hc1|KH^`PJybc}~MRoA_$-9Naw*jVZe{mRP}00B+Co46y>I;;_+7-nkuX240^hK-Bp}s%vHCb3iAm8?12A$p?B;mc_;P5WYYiUTykT`*t!RED=fyLtI5rfj+s>rftNGa^%H0gPI^cm~^(!7}G}PzTE1Fg^poDbIX|8CogU<A`luN4_3o*ZH1cico5c13sS~&0Mydssqc*~v_VMr__`xV#a=NuDLl3)jS3?q7~Abu<vE47X9KX1D3I<#eP55~FoP!EHVxP6q9t3r-eh6<w>rIpl6#D#25*do)5JKkK5&@Fqon3JNUaKF^LB^z@&BO;4A7^U!3sN;Gbk?i7zM<W;kXuqkQ|BjvY_A|Mrf>hK{m?1`XrGc=V())aK&@ix5K|}1hM*ojBt!RqI)H|JZ5!617T)j%irESm=dW#j{J`EB>pw1U7ndah|@fxvY&NK^&FnRfl!nQ0p~OW40n-DI<SwR5_c=6sY8D%xoDP|iH|)=&uK;{fjXDz4zrw`SFr(gHenYoW{j33uuy2j>$xDvYZ01x*uYBp<oTrIE3(cErXB8=aB|LWL3?8106#quFESMxeGG`FryN&fXvADC?DE&ysLaV^u#|;siA&q<)ib5&D#Q<G&=6gZLul|ur7DEY=;?e3LvR_sXbiR~ISaH}sEnZ@{e-h%yC=V6ynsR}BP);v`4n=n=*rh>BGvR5+Ph*Hfm{GG%TsRW=(S~BfgkY(G;CKOaP0~;vfq3cT?BP5OCt?eZCt^`Lt<3gsR1P|#7#N`&TJL%GTd8v6CPNYffWD{pLSwn%i)s7BjL$@czm@R8?Z1Iw7cEz4Ms7qkBo%1@%E-af#FQuUv0<6CAL%F?E|kCi{OpGzd8Dt>1(K?u+X{j&35*X;js-p{Z(k89DR$QvF`L%=I~sPi%8ZfdBLHX^>!||qYLg$IOj*_h-#DPFfM;4xYHW|&vxa{vB)5#f@T6A>bQz~#}gcWD{uYQhLcplzF#B~8QOP@t8jxb9pwSa@qb7T%0-Sm?u$u$)cN-yU-X}?PtM#AF0SS3y!ErmabujeU}tB(2UuR_nHh3f0oU2s2qq$7W1VIIJW-?@wBuIpGxHY!9ID48m&o0)#>X1zy@@_sET*r-Y^6VkqYNd*LsBvgpkfJAYIKt)xZzu3V`|2O)l=3YGbbTLPn;ZlbPCO-bq~AE7{)eI2-qLfjPgLWLV24Kn!Y4ZJw5y|bU)`<=~z<?W1{`!0nwE~bVKLM7ng0_GG^*0WqoWGiO-<t!=@uQE{L#Z&9JOdWZ3Kn_6E~bPR?5W{xE}viuj(69n*NIkG8q>QPe^e!_CZ-flkkDdEf-DAQXwmBz4>D7A9edBcYny3a#A}x6U5N=m-;j7}4ceGGjCZqk|&7&+yft4@YFQY~_PNXmxb#m>DV4KNiKZx(a94k;E0%*$rsEkJDG@8G(j6>*K4=`~oaOJrXh%D?NlfquEz#-v!gzI_9tNKJ!Ge`@@6)1$n{uZnOoDSref?N&wzd%Hhf}Wk6hNGc?a8O1_Ts>So!)*<%c)gHsO_@gAp08f47d@+60zq!&-AZl+ex_MS}!4}*CE5O#W2NSJ8hUSrd{EQs$=Eq4RXX$CEZX%4WXPHdaFwo@T(0&_4|z_MC3vInQ;;x}|n&~Q-FA2VfOD*LM8ZW~h{un8x(B~>r?Fs#J`_^g^=XSLE)UNyvU_+*EH4rexcBpfkLh=6)Xo9ab)k?kXPq+a(Vfqc$$r~lc|6%Z^h;fEhW;q6g~IpPF0F~dTTgQs~rZZXS_)nNGTTn)tmbi=Hpo>x<WO+Mnuf#SH@7h3{`qu(hra)|aB7#v2kI}$e<$#EiZTKg$5&Fw1<5mPLD=?aO%$lpEOwSq(RMvY=f1j=fRi?|sxM-dPz{^jZKM{!<U`glH7T+Kj;g^T6S8*|T!`OwpJ`}5QcyWkAWaTRY2Z)TLe7z><62GFJ1kA$tZlI+hE>Ja;z(wZa1Ur*d#G+_I>sJiK;-6K~@LZu*&0K<$DE7`+Adq_tOYT|mn$})z_<1V<4wPH0(g)EqYHz!DX3N~wwj{DhZj#>24F(Sy|2sr~EChE(#B~DvG>dA`;;O8&|3$ucXO}?(pLQMVisLz=ThCs@pea2IV=lPDoS)>Rfj}+!4n-qwuo2fCe%}r<4agC_v?i8=LX6k0PQR)n`9=RkdG7OWTTff$Wg7@6u$f=D$XPaA=4-St%D#XnY={I9kH)_SR-u<>LRTwf%4cQkBh`b&jZ)7q=)O>d29|$4gh>sgx8R)~jQwp|y{9H|b!Ojh<)sbcaEN<MA7(vs{!36f{X+(VGF_5MMX8ke(Q^;jeqLQx6>>i#-p||*JmXbry{sWO07>TEco@QKFKve=A6@ZFu8<Ln5NZxGL4HASP!oW-cOoV0k-eZ*+Q7+=G4Ns>p<_Ch6c@`*k;gNu{3q9WFVqobtfaVy=+&&WKF>-Wxw<;#jWwaY;wcAgf8DsgNUV<l_DOT0C9Z2_4dxmD8w20M==;jvq9%lffi9lW2akxVPLNAz%F_;aFEFNPhV$rz0mF^o|9*1|t<H<v|OFDwCFzX6W398RpFR=ot8i&Myygr_D_uLJR&()`4WJD(GA)I`}E-Gldj1O>U8{99yACL;cHouI8o=BPvC=h!bz8z;c*fJ)e3@$pdK#B=wZb1_R`G^5#v`#Bs=62IL*aysLV5r8suHgYbx*mpJ&VYDoPx3K~Kl?=}D!!*cRFAb|R|~qCx6o}0_h#I9>0DFD+RWi(!X8#b93wc6jJS_2b<nsL3oN5j*AIA^Gx7~W^)}-iE|wpn^g0i)d5RZJmd@D~PjD2w-VFc1dkc2z@Q{$o(2gVJj`gdb2HPsLae9s(HSj}XV^eqokh9KmILYbq($VVF2tKq@t$cM&eNGK>ba>+S{a^dAR2tJwJedS+BpTrGR+sD7JuWxL>vG!(?N)zgrEMFv^b)gJ2V4zW@`SL%c(6@64J4cTCS}r=W}uh!x<**%7u(KL0b)&m=oUUs4G()XMYfT#1hCW)20~oThH8}deC%oE;_>u)Fb#sRJgafUF%{y6fwx@>dRzv<|E3B9cxHO-jQrt7C|~mio?xj&=TPr{xtn_qESzW?b5yKK`f;KqyNjUxpPgvE>tfOzEqNfROU4>8n0_&WD~`Kp0zawriIg_<&rISY5@x}T_l-OCZwS}>8#x35hy9-SwMmFc9xgY=Qgb*A(6MJthchUuF#mSxmnZ>Z;i0c|#oA{I$c)@dnUr%5i+hAt@a&U_(=MgjfDgZpkL9qT)bb3~C+5*pSb6rQl_n<@o{x1Ia9JOtIB`O}1{guH&{eIxa}V%jy2Akp@TZ{0U<`(RUc<(jbgtVJgIyDq`fJxf-c@afB#OraqyU&GHI0C}Z5ttip)sG~p-F~iaq-s)rQwK>*|Sq&Y^I8k@$e`^mgUnm@Lwo4G!(U3&l*J{^VmrmHPCxQi>*yOHji<D*`;|5ShVMimyU@lH69#ZPCEz5hPg*E=_ZDEks30`7GLsu$y9_tn~!?(ZcGHHj}ymg2LZ3))@%dlU<kI$Pk~rs18-z50TZBgQv`r>)6Bt$4YufDzh;*ohyw5c_H!j8o5{=JIl#LhnVV0RyZA5T3qu#|R6k06Y8V)Sliz&IY0}GxWsaqIYbYh0bTbI^<ifABS-LV6$@YI2Uv>-UJWQL0*I6_5v91aTk5*nTIml<$WkK7I^2@L}6;!|W5@w2;HH|VC>2d19LimEnopUBvO>;s6K)tSJ;&HX&!WFk6cf7*53Pfj>0JU%*CsCkMI=K+ouLD!{Fk1`xXo<!5V$E{m(qlOr1?~lB933cz$lYl4dx9;D2Kd6vk$#gN%Sa#WSuEQ;T#G(^j{3n7(S3E6q0F8$EiLw$<&btfXm_K$&7?}KChGc=?C!<!Lcn>`*Bd$zm?4ul&+`h$7z735m;wSQ#mHZbJe~~2tbCHH;}jdin(UHL>oCW}ca8NF;)w44a~$1dQ&iP#rROSC+P23TCSLfU+RpHaw4H7+yyRG<ym}%SZm5^Ek6W|#`e629Du9a_fB-YwkH9x@I;J`urK!uk$8Xil^z?tRv#Z}U4>mwNS9-RahZla(f#P}W2+NR4`dV-Sb|AWpRP+=Z%;*RKVK}k8_Lxh)DAFmF<7#g>qy`-G5zuUgqYuH`;V_B+Co@2TScA2<jv1g`vM~)$2yW3(!V@1$tQp29juD*J25w_|y9xgYhyGUMA{6%{<8Y+h@w<js;z2ib%Yq_FYZ!ti(>Ur~-2E3%F-f<@v}p379m9?ByMct^p(p2_d$0jsnsXsEtlLxqesQ&Xjk%H2GkUL>+8I*I8fueZXKB%5ZR51Lu^3J671oR3%v#AO!2*FaU4F;%3>(btp*f&WFox3dW8?3{WC4P8p4!+hkgZM|hQ1jD0r?ipwP`O3vr#Z-r-~>a`5KEK3Rmh+D%%iPK7l1vTo!vyI<Q|Q4hvM~_1rp>g?Q@IS@EBkdxDBlIWB&GC7Jrz@&34W`@Zvpgpc~f@@9ZGWD8Z2p5Pv=Z+g{?lPWMnPENbhd2bt`iqO3y#L%mtD;M+2F`EE(0c{>1sWbGaHHO#5cgH_lF%8nPQY{k_9rD(RAJ^f1$AAOuL})XH<6`8RMsjE)d!fCS#7;`lePig;!)>;^VGu`d!(_)vDO&Ov?DD$By>O_3wUgfsr$;Xh6*i3W(ELNS_irMBi7X33XJJAe^q5lyH=Fjt0@`?pW;j|-4l$vlLJ0tZHqszv?ERv4tTa#HgcX+qxET=xg3pM$-ZQO5RMzayJMI&A!uT>Z+7NqWrYUhn%^Zm-)2o@;V!Q5o+PwCC06g(Tl2j0Nd!xoAGYmLK=Czh<L9MzxeeL36vi2L?flP9cTSL&L)tElpZ;a(zmOGzkhR+itc#HKc*%27fnJ`I${2E9p1~9w`z=Nl}pTrP(BAf#(mXiI`ZP=d?F;EYtEafPz)4nR^6C=XK<N9=ZW1Is@$Yl?+Fbu$!bMR^zf_v5})gl6Gve!FP0J1t%H>j&E#81UD>Bx7!1P5+usNPBZlTeCq#3wf93Co&$Qq68NSmgZW>~7*r&>tz~(|fD0$Z;4(-O{45*?l7<bSETE>qC&FvMST&5U%*^1}=6EIST^+I+u7qIy(>l#GV3U(vk@hi@tAG0z8`3RWzqtwkSJc3H-(q^x;-hEOWX>&B$LAYe7ZD265S9^b-7G1y@Wsf;1gxHhvT)t|Idcp8|-OZTn@6+YV@+hcQ{e5Dp?Ag{fFQ;kJ7^Mtn7FNKZ-wy*dB|lX-wMfU8RcHTPAnI4sIenAx<@Xa(1+gf+DYAYiY2WJn@VM#07hL{2FyM#jvF$L{RJBxYA|v|x4<I(PIoxJ|AYi!sKTzgyX^$dS+aWkrsYef#!=iG0wcJZNIJ97#w6k48TunXl|fG0r;?`b$J&Xr3E08G39hXIw2)o+y>zH=M8lOWclo(_K#I8T3{7BRamR3`E1^{^n1~XOAMhLF|JP3Uz7-UJTrKqI`J&FQ%q2*O;Jmf?>l~0W(V2ZQ;(X<c~2Y9PB+D!pJA0>-__yHB<D65fps!xNs0h+NSkQxw}IGLUL*$2tv4XUPH|yt79};*xh1~12S)Wh<MgYLsd>dvv{3>=1;~wmuv!SnRIBTA&WZ^SSc^V&fEx>=q=G9skcOrj?e1$=nt>|YCaMQESwNS$q+|Byb&mur_c+(h|{@@qlXdfuc2h{cK>JuG<;t7zP{;y>tS1HX;D4EbHM(^gR57Z_MP7W_74Z)tnPoa`3Tg$l&D;pY+rqJO)IUzf;rIYyuZ80WRa2s4Pw}Lc$eUw*@7$#H7{m{D)O`=W}F^zqsYa1zH&H-S%k}dT7ZxAfd@^QkGuGXsSNQy?1>2s$3k$0T`VXho<5OGZ+950DSStE1Eb&O$jFjrvOjTV^-II&8$N-bJ1j$}J;jqd&*foN!M1KIElYcJ5tLQXjQ7O`rkGPgwSA((;w5@yheuoNbbyF=;c3b_T*D|B^TR074y-{7l?E3Pmys8V$e<b^sBf&gXKH>-E@8R^Gn~(n580rBvLN4i&Y;s`GnHy{A(ubX+-JzX8zlSiKF}rM&%#JHceGMmhhe*EPBZ+#5#r*kY8%9R`SR#B&T~8FoO;0fnbN91G1h~Q84RsPN?uQQ6XA(bZjfbVJlP@4HVLhb6`~)QStMCZ8SF<MN77hGZ1~ID;%c}tDwLDIuLw;BH6U8dHcu@<3oN>mK#Qr{?KLnWkhd9vg5V857Aagyg6a2XDG0!k<63)1dJ9vz)Z>I@mB6;L`rNklQ7EFBND$GOaZ?tIqK2rc*`@V2C~b*u=Xoz4A)VF7EZ#rCSGT<%ygPisTL_&f5x6NNT?aI+D`Jl8+63U>y}hyX7<V5NC2ZY{orxWf^1DGBy6vUk^Sr&9?CV7Fm7~tI{kO5p#@y;F*?k>G;NgJtCH0}q67K1qV;v>$bL~YDe&1@K#N~KDr*;;9z?g-^sUE7j4I~1?mB9q3p%b>KWK|x6HZob+CJaoEB8YAfj>pA<>dQ9q$hk$9g0O$Z`3Dz<Zl?ZEu&edRY)j9)gEmis#t5LG&)||V!yfdd{pE=QEZ>k4vLhdx89n>+?0`K4CF;c(IPvx30ilJvilc|afHEJR{k96K+#0Ak_n)K}xVZ%D$G`)aDfCAlC7z`UuF)@>9-nT&DUPY}WRA5MYzm+Y^)r;+o`#sVoClGyIWL_)xSelerTFuqexr2cjGO*u9A%I;!VW*3`yQQdM(dFt_bmMU5Ao~Z7!B3{nNG`{aH|k~IwdR|u3d6WPqncN)lqt-G0cI6&2x3WJi_TIvt(d3Y`^GB!(C&A)B6jM)TWbd*pu#Z*a8UhTyHGu-ERw21y{^BZ8|W_|D6mK^AF;nK&*aTP$y1?z<~G}g>mn+$`2zJnDduQwfWCIe&Q;(>jb49gGNmA(}xEz8Ee>bHx;ID7%z92I=5V`Zl&{wZ=z7lf?!}f$N#!`e7Bt*6=aU5Ni!WcA@FyvG01GVxo@H{ZL|-M=Zs)}HL%sCzL~zmXxyA&w>@S$WIne?OyBIafE(f4A-0g;boyA^o^a`gGcoN^IO_Dt&jO{%1DIM|$mFdL2$0jv*BSJ+%|d|S&`gEBS6k+f1|UTD$(5ue2JWQimX<P96im~@aXN3^3&ej7I+`W`m`vHJ0K!W;jL<E`lEO@=`^=ex4U?L&=T|5D(h-KqMeIq7w8fy<@_ci&j6+bk+L{=pdp<UnHp;6Cyb@|v--*>g5Iql}2jwdgpl!ZK-Z?aG+;o~J6lURNzXv*>H^V|h;m$ELUkK30F^crOg0j~4xO`MAR+)8k`Kh+qMgPYj?s{l@V9EGe*sXV*>Cg<rL!E#t<z;apkX%dwXF&Kf?=Np4k-V{-Kek;9`vKr*e)eedtVW1x@L$f&lSN>!NG2NNl|gvvaGQg0-WpjyBOKk&rS*CouNW6=&ESfFh)vM8B!!U+ccXz&IVZOwI@cQ#`Dv4%d4`X9p`#WhufLrq5XQop!PJ1~{B#;W$Xy`N1rN#_UKwXFlh2C5l#lF1dlCY6uD9v@fo>%`A)RWsfeTa<rylWWbExdyHq$3W;7dsbN)8_Z#!y|gRCr!2%t%7po>WePw9Yo|maJ7I(Wg}JBg`|)>1)T_FO;!pKg$VE&1KcLZYVXMP-?54Ab*u`6l(Zm@DZd|*9mChPKM=ZaxFdn1l-<Mg#DgF4X&6Glh1I=GwilCDNi~iZ_=4g)R<odO1NW~8P9kg7e~z7$hNU}Mk*J3rGyIxXx_!~JkG8UbFJ1PRHIUXNxKL;J;rf+03m!h$cLABM=F)Z^ZjsC@fu|k8afJk9f240Z>e5~HQ*x8z%+L|EeL?4ni<J9kqW2+B1*MVq3sL3+ARP;iUx4fu?><{Q13x+Cij^QmqXcoHVRyu>d9lA1nt=A6i3ZzU&x-;Q59FZ=>zG~YjOEdl41+Q(U0Kc!B!ZbD~O^2^5azvx?|Uh6CKBlmMD6eWK!UT;MBT@x-|?>Uyp|jfzZkInD&P^gbn8I8%LMJ$YpzA2G^2l9ayLiQzlQg77>ruGhM-BGlI&4>8W6=B@MM5m#ArT0=X}Tfv8)hd$f;#lb#w)LS*Vpoy_=xQ9Q_DJ^KvAeqk0u=NCxl_=Mno^mxueG4Ex1ek8MeP`s9pC5qz-eL)J~d}9r80J<(Bxxfq_zkGZ`@XEhQ#LF-9RG?9>`x0xw^rsS~@9+SD&4G<y-$k|x%zg84-aN%|n{>03T4v5zsEpY?Hmw&t#kh$NFr-rFrIEjc`PT_Xu+Tj}0jmR~miyZ!xEy)>;$ih7*<zB-ubh3^Ze`njeZ3!rgFD~63rw?)%Lh0Xz@sah@E}55L>d8vJ1z~J4kjtdL!NXTt8~hE{D#SQ>7|T;3%R+r{=7*5oI6iNBQo|oOwz{I#cucMmqqs<|4f)0<MxT+_t{pXKF5x4*>4T-k%g2N*vJ*=WFSwvF`av7kY%^uz|ne`!MNQVPT%-pGw+S0@c>Nl{b>_-v!c&R(`pX=6lRZSJ_*Pcj#!Oe+P!gd0w7X`Ph4e?JIpM6v|h2wnI2-6=N0EL`T&0uHX_B!iE8*o5b4U<o>(nEApF1XCWVm^m8D55B+U;zx{~4QXoIM0;{*qCnYM>+<?~Kp553+unQz+K#4)T;kY}z-oU*p3T&Nwi0Rbz7#F>!ZbXPu%^lGSsDWL(=2&bR<0M0|zV_!J1_H$Gw6Ui5l9)zoO)5AEQh3Z*fxA8gSBw3!plkP{B%5;$7mMRglH$2(srT3fadN@S&P)?@e#nqq)m>qRo%J!MnhMe1E#C;xGN8xHYR7dunyf_MH)*}Rvl4g2%Vi8g;Xgp;<ug28U_ELbSnGFFDk>8?<iY9p@t6YF|G&^sO?}<GX$E<yJ=wv~I`P*v0mW<{t44Ftku1KVU#K3y6N+2KGKz#(*=fT^t#SppD8gpmoXmglI#3^FG;Uox5d~k6LhMkfsd<^{E)}gCiu8zJocg4$k%<MguRTG|VwdwlE$kqVZIR<ZNLT?$<eb9Qo2|!QIL&G*qHVPjfV+;^7Vqn>ciwc3j?<*_&{PJqKW5Ld?z0v7-Y>gRKMCEgC!qO4D3%p6!y>}X1h*T;*+TriYggMr`Is2#CL4?q{hN@i8bMFXmVa+n?G0#EfW(-#f#L)BQu(Qx=GT9<4QZ06<w3aO6MIPnN6Qh8sJkC3>*rhN7km3@v$haJ?65X>2Jex4Uwrf5^f^iZ!DId*_*P4fR#9%Nm81jTUaBu`ncXg_~KE%b{8L%3x#E)C2BUUxfdybT&Zx3oH?QaGno+?Tg3jC|Ib2YdVzRew2F}~V!+Q3P_#a6w5sT=T}KFI^*LK<ky!<%Q)7~W(ymSH;R`PIrVRA@p6fk3#=<ya)*9tL8aR)932ab#*_VmC);{g6X$cQ?-E4Yf-PPw8-GVP5_J(fCE<J;PlJT1oD+LJfp}3r}^YYc<e#hc0zSay#>JqY1Llxa?WbLpvhk5L7aIAx|dnVZeB~Hprmlbab%58E1sO;!)|Yu2y;|({jR^mRSSWlomp#=Q?4j){gv+OkvSam|0JfdRlXatH<S*hy4-HgD{#oHapwq>MY|^)oJZCk3AruoaBXe5}jMzHW*=?R$tYQYv6l5eL4`!Vp3qDZ@YbG>)LFc#0Q<r8NY|G0OYl^$MK-V0d(~o-RkTI5;+eX!|z<Kq`DSdfb_OVeoWBifzUiS*(xTDZ;QuE=VRS(=R;k+r_=amtOh(+`V<$FrPXThkHwVt%veWs_UzA$3r%dbVKNsbo6`TwKwajf@csLIIdGs($(O#?3KX1z5-OQTEVf%Cpr-J!Vq0Bggkfb<ox!Y+)*=Q2)u^yXgnxQ=@@(^dht-{VIowT{b1$aNxnN1a2)UykB^rD)H)zq|%(SM%=7S9glZ5;;a`oW}?m!)7e7ysTV@#mzxRz^fd-`%AAnv5aY|mprxzs*`6~=j50Ej&QIsTJ2-!LUiNm$vzL$x=|1hOM>J@?K+X63;UNZ@LE>=%bT7}5^jF!OHRZ6K4qjGo|c(aPbiri2d?I1vSdq?JV04z+-q%YG|ozo3ot@GR64$I8fka1y`8gyImf5l8X6g~of`PMiH=-~;UZZX|5b1aXpBd!;{}y@YV_#bCL7=Jp=2Y{%zSehEQngkgrYH2u^@XHE92fWfwA+6oy(KtC7LMZw5oma|$R^P(3kw5Q6)s$m!pK6ZT_cbI8Nl>DhXrlzy)MnOiwby;sXU&1;>*@tau$|=Ha-HiOSNP$#=g=qiDJ7G8C>g}m845V1cE0yBzA!lDbYyixRrCuy&x|J(X2r3{3I4X=ogn~CtH?dLa*L-EnRfVVsZ}6HZnP&<cl#Kn@A1Gk363|&Cvxc!M{7NdKR<C(Blr#ou8JABWfDlCf#OZscdgCZOY><4p3k;9txyI1+`d&LA4oH`cs8M5NE5k(z!a(r-^PXyO(ziXej}4ONOhR&Isn2u;#AyTNy&>ll-bz$){Czw43%o*HuBeP#YU#BVw_!>K_g>kNJs7dlv&-B$5wX9aROUtJfZ~Rm8@BNK>!V<LjNKzk?mcejCQVuqWOY^uWtmJxZL&V+D%;LGTYxS7&SU(rf>dDBrqnt<HfV%sK!fW>=9pix>F}Ra;4MjFLFpY62pQmMz6V6TebyTabp#wQmO!JPUdW2(E2l^=A&YR@_A{C}NE^f)HaHn+hUM;Y6u>G4c5~X>V!{oY38(GYb|ORGF<@zCe-kDp#Wp8b&1xP)ChPu)w1<(4s~8OqV4bA8katnCnNoRXGQ%TXOhCaJ<_hGR+jYfLr0zfiRA(Nc%;en^7n?ZnZ!Np#0Y)!|8F-GigO@!)-C@#DUTskj#^jKNKI>~5c7SS=pnZ@8l6AoG;)vz%rlEvZ!jbxV+nUIU%gH!HYWafYDem^j@^JuxwE+ChJ8ooo@CgiBh*3%JS>4p#$(^<^m&KhA#|p}h`WdTK#vO4h;O#rrab#}xvkuFln3f1o2<!5v^;GP~-eTfC7E<XcQ%!v#n|#u?0iV%=J1EuaNg$w~0)ke1mZug3c2>8<&d;f&lAQz^gS6{RXIKk*bOlVw;pKP^Ko&LWEoa`7#*o+ALgT&3hn;(?9j4A`R!j_E3paK5J58q;)Cxa+G0WrQz_|;I=QE;-1J?E6bTb^M&fMJOa$whZ-CVU8rv;D~L*WlvXR~92hfGjjsUn9qjH(g}|9NM_#*Uof0~GJr2}7#GtIla!5TU6a0ZZ_qXqUJ?Lo1dYUdP!Pl<<1(<(Xpu><r)gx&E~9v1Sa{WcvlZv@%$RArycuM)G5C6jaBI6FJ57Yk|OHWAG6)P2>9BVf@TwlHrU<PDYV@-u9DZV49(DWdFpd&)590<p|+IyqVZ`HS&j(ROtUR*pk#OZkw(&enHIXsUbWE3J2SwzeNx19%7_n%aeMP1P2cQr(W1sj3smbfo8gG(@8!qi<vnE-N<2(Dv~U+nbbv@2xT&XbQ{evgrv@!H`p_YVQ|kl!daCIF)7!C&d5?NF=X`b`iW@x+!osu+Snx3l$3oC!Cw1~WHE|x>vi3JJ+Co+w~H(oVGpXl8Sm5tC_=zVBX3X~o!j=X+Gpn&fPjO*6m@9JA@y#XnVPen6lQRQQx>BO-dDf_FB(fUr<!?kldYKu{<uw&JmzK8+RU4IDht)iBaA#CspgzI#6$59J)<p(cpNlH$4O<+IpRyG)!v9}>Cym)2*cIpIy=-f3%WYCPE6Ox@1~kVKtL*#a{*K0jYT@L<q;F7nHK5kaRjDZEgP{Zomh{c49ba*05kf`B)#MfOUOnvUgGN4I(hJ0k6`~3UP!>6%HmjrSr9c-;yNkfIx@5E5wp`w5yVrWDFNytJ;ygX`((IgkvuUIdS9-jH=W5+id9EiA5tjDnJ9!K%_9?o@6>+W6IU?hA=Dj{anFqc4rInz%{D$}Xb7O@us7?aTE?7cK(*4(nCYDYo900~wf*M_asQVAb@utdqG|u<0d>cLo*0DtdT%+9(TpgAcVp!Q2f9Eo2`Tc|$<5bJ6%ihwF?AI@JH?Q;6iFW$NUt#Pn6h@4TEtGeJcvzWkL?;Ot(XxXG6OF_js`ej`OR;PsWzn6b2K}2I%2ccEB(j}I6MBHA{x+VrT1vl9V-vm!uS(mkQf<@n~Tje$N{1A#+}Z;fV|rPs_A_6EtuZ(;uw>N3!+qj(y~7$+G1*ZcY_%p*fW<LIKi?7Z1@7&M7T@`6FZCZ)y-qs;2A@PD#yqIUL*=+g|s*4Lj#YyddDd(cgb7END~sb82r>){IlxGv@`iC)|3D(LC(pGQFxI-*%Uor7lL3~BK%=X7XuG=2gcXpI`5i;52w~`m*|km=@w{Hkwef{&M_m9W~ONYm&LtJ{REGux=cCC6EtjC2M{uHz6tC*xVMN>&dUbmq2OTz(+)LdwRZ%pDhw#n4Id*ooQZy&lUXMr_vI($A+(;Fyju8cBO`f*tk@0E-OWjq!I>44`&o`7fM<dgM-fyMfsa8uS$G1Qk&{2%OkFa6s-YaJOk0~=n9)^j9cwNM#mA$W|94+!mSxMTThR_}djvt<7LWJo{&&I5wIm|1tB*WqM@5Ygpeb@$bJ^C9-7fY40uN{1I1KVRckYQH)PBNP{e<*Sd8~=)BciH?0s5p@%Z*9{U5<l*wj{P3M`hAw0<F_oaQEcnP8Z(CFbTw(`w2V|28Yw~*r7`8c%e^X4~ZYLmd7en*Z_Ta^u|CtRtA|BEV+zNvoLJeUTh*+0AT&nV7j~z6xqRq&BefrT|p^ppJ(^UsZ>LUunes6f~#l0k7#uCRLk>D(cN)zjb(U7&Xy-k2Y&nGNaM+9j<F;rW%wHMk}8`u%<0+S+Ltk5AB5SsdP@3Iz`}yv?<()(ZgP(f6-A4inRu<WV5A8*c3Swa{yX-=xS!Ol{|t}+`EO5{0zQyC(kFU~2n3>l=p)Wr5ZCtL4c5)xaxtce*UF`p5P@b{>lmn=t|DtYQ`3bt9xPC3A4kH4(Z^&<%AN}o!9u$#+VIDLWe9a9hN4g#3j*#e(>ro<r++8VvTWz50xXr%GE0+RY*_J{^s?OL2{`%@vmhYp?5yl0LhU0%o|whr*qEIp`8^&Z=`)>sESCn?8v=&GlwL!}ctXVCQ*GmHA7WwW`RPnXH4R$#m=yUZeC2ecgbQOZ9(t}&(<j6ujzH)e;Qr<28zPZ*AxtV<3t=tQ<iM8&Ed%2dwhcZ(X69MrY;rZBT(1~ZJ4Ke)o5rRYzJR-r3uV2lVKU6JOAblsL$E=dareG)EHWEw@*c-RzNg^0%IVjR{*nh0D5rtd>q}0~Qec`f17;ajpEEQ-5HfeT!=atb&^55Bvy$JYsVI)ait{Hq@bl5Bas9fAp(m60A=9ilTKCn#fdJwxRJ>k@##jOE6c}Rk`e}{qp&@#!t>^`<V{m{C{n3-XvdAnQKUH{*UpY0B@}lLnMNc#0ujAzjmaSn+N9G)waH|7mKVi>?)m+BwQKHDPqvqTQsiH9;KJqji$3NT^7o@|8Q^4NzrPWwdMMT5RFKZwIQ}GOq^N3u5=bW6X%@eE}pHRKzB4+7yku?*y#}zMo^Wto>wX#-?W8&R}raJZ|cLEFq6}y8G`Z5#eqJ#dfqF-b(&VH<%tGTr@q;j+<CYE90J&Jb03RcBexHUPA#l96Mcs+!h%rvoDVuxp&A>gzPAuN>D?P&kkneUuj!0rJi7Wd3|W?S=5>{C5aR>L^a484(EU}=;%ma~Kq3o)_4WE1(lvy3Vk#_-A7ZFJMF5lQC+2LJGi<*G8!$`<p;T%2;33m3Q6rIVGgWDt&$B7#1G`298j*jdHAW+P%(xY)sNg*_!Ln8$`XP+@;G?WNgfxv>F-4l#v&hH#?;vX+41BYsZf7;5t71FhPXFq|uirzp+EqSiQfeCR-NJQq3VOf)c^;xOABPO-CNSFXzIQub2@6FlLtTU_3>7RF!!uln^aPyRoLzC#R>wJ`qtABVm>=eQHw@&s7jQ2}$ioXC?~Hu1fVuyFD$1f;e*D0CLT*rT2Jo=h#M=sXJM@4)eHubV!yfm`3Sl+qb4EG6n}!r7v$0BzV~@v?IwWb(ioltuTR1;=ihysQr&Ul91AJSHAd!&Yd_&vXt97*ujA_+CZ#K|#hi-=DI?#<<TQ6bB*T)K5Z>lR%OY!e<IP6@xq8e_|Y$rN(J!a%W-NG79^ZJ8(#uRG$#c(A~Jn_lSTAH47T`k^g?nbW9REI=!~(ufC24IF?#qE=Ksl+H&S82dX7iUZzc_6;W&ZxhqzMJqOGVn9sKuQE>QMWs;2hM2iOuvFSM2$6ozK=Gqf4mO2;2Vi~T3Z5Ni{cF09cJ}_xukh%_7x=tjCLori0;U?6}syh$Hkrfy2zMek^ez0UN*pvm}cl<xTq&jjz&W|`g=qg`AfwVJ)uH<zD;L2Bi7B@TWp>fN5Fh{|()L>Z8VDW<E6Lj>k{iZ=o7HmQo<zs_z=%~M=4??qM5662JSQJC2J2+=OFC9@!x=IX&8)xVL@I1p>5eHPTN&m(m&UP2#7w2ay_V9IvyUxi$*GQQ<pjl8lcYG>aGLE{YteaPynATxBHq^wgV1P~JaCfH0UQ2!i*lR`kq<)7$tu5)2zhfxJM?Px1IhzJtwVxK&df%|+V`RgC<sYk)yJ-)*NQtc;NUHRn&GNFGDmm!{{`vHq@*<|4D~9M5v(do`kF0Vb5j^yAxV7AkbM)Gk!$)jlXR8Hxe+;CFLWbHLPNvyLdf1bGIivTgs4P4cjeQ*P<N4gyVTzrRw&l6e*qg|?@t>n6FqYFa7UMR=sKgQ8HW&u51lnOHvex5?M*B`yS*E6$_H_JJy0Fck%c*^jS%KzJPa0+4ie|C;)j7$``#h!L6>LbiPP}|$Dhbs%bhuQGe4yrCo<PRuWm<=eR?hx4Eb6MJ)v|XeXK?L9$mOUE&wfv|vj5HDE<4#cE1U9X*sgP;eh*oEvbJe>=!b}|uvd6FQ3wEq!w~Me2^-#=-2%-KTi-Iw!y6$!iCU;Dh{`4>O#2cWcz2M`#H9(YJ6C$Eec9U`?|T35HPNFh$b&6RWe?51dM}jm({^3nwr@HIQyxq1^xyu)wDR)Wl@*gptu~z!W2rQil`0#YCOf`NI;O!e_jn(-vov;xm}X%wFI#?3{xS9u!~zwQx;cknL!)sl#fk-VoKeX0&tmi28<OlC*#7mi^O)F+;jdY=i0iv}CP(g(HgU{2Cn8R)?aH_A5YB{9Id$l-7m|ma5a_&#Fk_=w<uexIG@B}79}Q`1Au`%p!-`EOPcO}(<J5ueV_b2l{%88DwRUu@F=Fi79({m0`jeJeM9pT>25P=8yd)48resHihO>jBgB7&M7_t}xA!ss6eb4@FadDE^Q8q9<Numq&0Ixhv#!F#W%@QdhpT766^Z9?^P4xM_&-q=>e?N^Z=hu-4$dB<mUlI>q#pjP&W`_Ku%-{Mu{f946a@elje!PD&Y-G{@`Dv6p<^Hap7MPB%dIY7`EVwn}?)aUFzuda;^rVBZ&b+eLpW1aT=NrF!^pbN|?e!%7^kGShGw(S+)soJOz5TR|*q+~!^Qz-<0zHX)mBXVu{Lm6?FmlT5XqPfNCY$TGp150ovV}Plj#Yn}!p&0(<EJUrk!Sn)HDSZ&qx15qCw>oZ{$xzD`tNAC(lU6x{bbL6^q|xIr7)iVx!QhVo_C*kxBG?j|LN;;!lJ|0o>QjUaZ+bMuh51BG@g!1(k4Nn<V*S4nP8#iQbDd~u4qsGPS2=Fzj-Q+iW94-iAA|r`o$fkg(kwc4wD%(y-Q1B+FLwjow1*1*aD~_36n!=OBrCp2v<c#Hjz3(7;8<ns=~51GFJ7gH(67Vfwe;EdakRJH{OmnPw1!Oiz<fmM+y*%DpH4-vX(RzLqBgZ_-Rc<aiQN1Kbt?T6#9y9fW_iFt_I&`d`LAlKE0)sDV^*tD|TIRpXrvLQ6^kz)KGZTpIW41XYodjQl-me#bw4G2kVI1oX}fr+^_HIgrv5rQ!`jWQhU}n*fqLVuu;H*N@fuSe1R>(>3S!w^StUi?qd+4Ii&_3#xA!=KvgDTGFU52=7>-2y|CSRh5+x6>TD$LsC~=XC*NuPP$>UCee+R#=e`h_o$=xA+YV07zehG9pPq;TFLvHl!&a8>ywG#*{os1zO3xa1^o(y-UY*u@=8i{bN&K9$#)SIS>>oOp^Jwk+&(FBy?|M9I`Ruex3w0cB>Pi}*f1NPZcKvK|M^`7j(+*!Pb#NRPoWr>zv3YWOM43$r@J^1;rdln*j+9x?&xR#vW*Fi4tb<D4PfM=aj;NI0k$&~DAU)#q^xdkwGp9c?@cijb%Ima4b51WMPyK0M|IF-u9Jc<d^<YVXY7u!SouqvFs`Be+)%j%Rl#H`_1mt<~^(aBfxmhyWC>J~>TwWlmRd1yb0Z-qouthdpEc5(28J6XQisUo`7mGqU9sE`EY-E&V%4*D4CvuGrfR30Uziys1!6VyW$>pOY{rtSg)zR^PKI5CB212#JSkggpSLK09L9cI$ovGbX1Ww9a4TM64DTdRe&m)PNQ&UH1Q~_Vijr5j_`E)OA;e9SwWpq5%SECWDtRkoAPQIhu42ItmyF^4~fF<_V&lEZ-i!>fB|L2qDhzmF1J|Xf<41W0Fsnu_u%3S16W%806rAN=`P<$&DqB=;845y*@lck-5nREoT0%lJ~1!(i@c61Sy!Wp_w+t-AK|C@hOT_msSC0bpjP4#wrhpHx%j@lqKmE@gZ>{649dYYgVIUSvH(yh)%5izbP1)Y+oC95XUHRy~E;dIbbYSuhX{wnQJX7YTlFT2&2lfa+1vK7{O@?_X_Px%8Uv`YQUinh{w27gM$m=1m1@P@wCn<p-wyKT^k74yE&_){7uzs_^l_*7iyN?}r2lPl{&#W84z;Lrl4b2=?AZ{@RzN_U>Gm2WP-Q|z0!PMq6so;04GRo%0wLQ=gQ-wBg`y>9G_JBp9CPw!by_4btpOXZD_)OW!j^-P{gl)s|__`FM{cyULiOX!NT=G7)7y?JEMQI*e?Vo<6&cXTz+ucP^C>x`70S#IX<d<PKcy?@H2AqAeBvLi<#x8!IMifUzdT}7EqzT-{nv!sJK)ksTo%GC3)>DG7KS0{}$-0e4C(ipKf)Io(Q=~sqRZB_U5U5-GuYjx7-D=Eh(Jgyujd21!}hZ!>|$du{V&#-Dk0X!0^z4waek{&RSXJ&H#B$w&;x|)$Az4@-p!;z{HN_`Z&_o|h$S1H%k{`tA%BOR3#=!!7OvBEs#jY`pT6UGN-9Bu`Ok)x2-*7J&%u3pRLD~`n8X@$F^h^IOX6vq@#!?><kB3@243e6L0kyV%{lpS37N^RO!Rv)QMUKLe%sBjuRrDmcaOEIzXPYQ_dG~&~z)G^N#MAMd*zkAG3^fnVg<y!7`xpHX4gi`L*qkNJBUrFIBp^B1v@?$PnO4M`JG1N(^oKGsBsKrh_@$sGCR9fD+Vk^m0Gr~OM!+VAktMbfZJcZQTCu*wtBoFo1vq>}<=i%2p1#K-RV5-8wBvT{)37NX~H1)I=qLJ7>(n&?7iCkwc*sQQHcsHpK%Ft;eCkbt*#6wO`w>|fI%Ln!N(zD-@8MSw*LqtobkP_rE&-)IffK*!nVVaCm<Ax4`hKA=9o|)s0sU{y$^B$nL-m=#(u5`Yngw&CcMC+{;<)TJL+Nq`&%}hhqNhd16<Da~wv8J6qfOpT<{Rva*bH{_`2|!m?ZV7u({<mW5eUXwpFG?`${y^U(NvEH6f|tTDf9Ea5OPWuKjVC@h151;dr<yrU)Tyq-{>DOulG&rIYSx*%M(5Yhj0xeM5LGElN=41QZS<)3D!pXF`KFCB%~og{>ra4+6%APBZza@EhF1|(9@e4H541pK=e*I$K@HUoUz*mLrFxPG>(gsnpH_Y0zy&4NZsm?j$FCErS_2`VUs-8Jm|*MrWb0`CRv~SiG+X>vI>66<#5g;WTsqH^cjS4vjh=eSs@4yhQHpQ`tcCXT#xScP1BGIZ7_d(Hst<VBp<6HnI&jrawW$5Q(ZwaLX)J2H1g$Zlcmy9Y!o4@5nbAs@p@+7sSD}B^ygE{X_l{8bdG(WRmiK4PO*&j?b*H|`GOawSTKS${gqgpiG<d2?O4Q|C@kr<+m?g-xrb74<7ka56z**qY63)-(%+W^q%5!wB?x2It2oNox%^UiRh_%{*fb@C<>k6!!JbA@>g_T+)$<Q5%c7~yxg>wS%oRJO=m(}!HLHcUugt@G^x=R2oA9&1C;6zeWHmKwze~TC6^c(4NDuB@G1?RUH?9jr{ZY(>|rZoH7Igvf3Wr_rFt!gz<jfdt&v$I%4V``eGNj%J$@+zAwvoRl;@u;01<zvR0rhFrMlO|D`L+m?=I?t?R7N%%}U}FkOa=Hij^Jd>%xfgQ9pM}mQyq|rbbbg)8`iN>y<n1Q~woJlGodX`b;%lekvHk2)DDYR(PqF(Xb8K1h)8?aOS?k3$N4N5JRL;&Y_qYQ1^%AG9$juwi6#MzsuIX^1hjWBpoHAlSM7M~6V~_o&Qbvb#8&Y^I$*NMwx8ihsCxnM@m3P!U#c-dU%IsDFn4uM=M^`*M-!-o%oNtb_>25k_LV^iUS0m_y72xxB^Rx5jY13V!BYWwcX`h4~<{J2A?Uw(YD`L=_Oj4Ud($z`JX~JEge}AK_UtgU!Pm_)kq;a#R?5Q9VNlmqPPS$CL$}M^WGieR(UF#P+=G<H{wNzb#oe`oZ{GP(En8qu;2vgTOZSDxqETc)9PM&I(5vAz}=xLO+(xoz>j9d=m^)qQ%`lUMxg&H8g9z0L&^-6syEsY8KE$R9CN<%njcB@_-!|7A~h*O(u>et-&s`)$3;5i%B&s|@rYPZ&Pb?fU0dA%L+#j`$cD8%V>l13!Wyx*}=ux~mEb7nee2Y!>*@~XwCBu+ZklW8GU)P>hK&V)zLq(Ys4<Emvl9+cV4GNb;gTOfND>u(8GJ<n7tc3)8nPqt27@%G62Q_FQJMg93|&^qWFN?CiIYHI^XtCf9Na)y4aKFra8?(O6DJ|xx(`GxfC8ijCFBKZ}eH1+o8iDFxpO1o#6l8`FTRUMyHt|K)=wv`A|->vUEWS{qpn!fYGpL!;FRE{KP*_^TLmJA+oMOu)^*6P&)v|aRMZ&wQ%S%Q)oBP9q@-rA3TojcW%p#D_bQc{kb<kyv+NXQmf_!jFbiE{H$qO2>cpArtfVmXpQu3p)_Lh`7_nEpn2)}LhU`pOeIG-GU{jy(8j9hh-TlGRr|)_XCaV|CbT!A(o2tfxu#ptEV6c*Y_tyJvPX)L4u`(YBP*0L}8L7d?lE^B9&{Oys-aUB+LH#juh~Yh5!w8vt-IW6C#<763mrG?a`ph+#&t)VMhHlhYW7hEdMU#z=2SsT`+}#>>*`))jA^tKv8NnLP1aS10RO0S*-uM>LMp*nJGlsJykkD~YcR1*w|fd-_WCGS0|#g8SK9wF0Ou13~1M2;<DM{6vYY%tZ*NW*A3S43!96rQVFi)boow3UMy(^Q{wkis$rqo6^tI=J5#bt92rVbhP{KaoRQ9j}L`oubgu??7E0wCn=g2oQ8zIKJ`TQKTn8KrpIXspx{G&X0UR7Wa-e11P9R^K{O;e$8gwt`_1|D+bXNY=Ilv{7G40B^qr)@i6@@<yQPHuxgu$PQ{VMWi|(KAq=}8w?lG|)%PBjtQ(KZx*rMS`Vz>#NrZs5_ekK+1G(Ih7YNzwm@RYVbPT%Fk@}ZvRUo1jM^JX9Qygk&LPpm(VA2b)quX!}1sU;8n(w(ZS6Z>hJKDc2PwuXsMv;EVY@oYA|KU+!Xc~gxW!>~!}s&`$_ebTAkJT`G<{y6g&Gi|%u*N$uF?V)E=p-i`_BX#tqx&g)roS`x`17R<9GE4COCA+al;@S}*JF8%0M)JXWIA>t0y-lTz9df0*64!aAwlCC-R;wPPvk6Y?n%-2$7+L$N{*JfKGjFnMd!9IZzS#)VGoY^hQeW{6JF8Pt9P&jeXb$tFv$0&Jbg~H4bSK|rao;)WEDUi+VIrC;Z!4WF&CzDML#g~ae+q?N<<sh>);Z>2MefFaMk2h;`&=@PJDZfm@OM1BF>wF%oOm`!2Mb)D#ZB#d&go~>Z>o<?%91!Gn<u4kv{YM!&olPmuX?Ia>zD56yNQhhe;Oy)Ri&*t28B*2O4-a%c7CTj?)^t-b7jj3md)9NmIPe%FM8ef)e$cUbcyhZMZ~GUC7H*4zd7U0N!xb2-WY2ju4Is*U;FRX=|}5v4Cg-6d-XAxD$a4Tqq_6&`E}ydsEB7_ybmn3`Nf#U8kw~E#h&Q7TGBw)(CW$wMkB~Nong@(AIb4`>WuT<mRjM$aO9NSl9a?1DQDKKYB{U>JXcBwd5s*NRQ%w9oi>jPJI96^LspC;j0-J?Nbc*oQhM4X?s@F*6#vCs`IMS<WZ1;oWc$tbQ~BHQWs#+mI?tBbl~;Z>@m%~O7#lD=MRk<ry{N+xrN~T%k$*|+S*K56g}<~WasK_m$1k;X-(TDbjbUNI@wm~PM(>AS13!7Bl(DB%fuDd#u-Bi@%^y|5>Ff$h>E=>7BSoh^Y_`pzr)!WMmFxM6v2#h=(fv)(N&@31cQk6PjuLYI`kQsEdQ@AP-F58VrW)<Ea@BZKSrxmlRoT%(F@RJhoPb_RR{7%Bq7qgH%V=!-A`*TSc1N;UD%3LK6IooVN2W-ot3Yp_h6G1p!WH-FH0@~Cb68o>GdwOR6m@=pe5)ig1}+b<?u<{YXJ_ZfRpzqk%PI9=^p~E^npoGDniG$QZFW7GWJ!TN@&0f*Ji4_sG&HtpH3~?fLvd5@*oD>b_S@>?oMkBWPwjEbu88Gw>3(aotUN+z+zjI<sI9?yp8&bDB^>t4H%|sySfO9%YUyg6tMeDpQ;O%g24ILR>~gncgF;c5iUBJ*o@o+}?<vfB_v_gCb?&^5ow(+?nz|y5EmKxW)y}lMq~oULC9ZzcGW|^b1S4R5t3eOP*a}yzgk!Ebifc<~aiqXLgXM01wtmW$b5yxHVX7tIzFcwEo;j*D^Pulem>TpTSN&X}G~zmW(2~t&|AVwjp>dcBH?L01i1-GnS{Y`=UaseNN2S1XW#o?-bfvU(a?0Cp=JqtoEkOjfuCkHnIrn}_Yjgh2{nMf&f2U9EBLwV6Q0X8&!!ew64Dz67mAA;dt~&AcjDhe_j(fRbp1<nYUq73+7vvW)Jomfu^AUQA`3$mKeIE7_C$C#dyWirD!aNhTjlH2Hhwqnsb|i|POYA$YH?NNDQK}`@PCO1p0#G50anq>~_*Pe}Pg5HDZbi9Rs<ar$JOrS0ZiWC2a!jC(K=dSPpWz?p7h5aB%-6QA+{L3^OKJiQPHZKYWfO{Qzltns-@Hm^^OfrzwN}cGq*z0-8lhZC$>UqKc@%1^!#yVr+$o+4FrCTi#hLJ&VS;JPO$!Q-Qthjf-=XB8qPZn2E&SP%lr*kX5K$MUbZSGCljb$cQ(-d?<XlU8`_nIp>T!i;yHnf8a?vwZ3YvM4MbXB%<`nAQnF(fw7X7Dq!L^1hREwu%u6I6bJ#$OsOiQgY(SuPaiYLCOy=*3go;+g+%bzBx?bTFzOVPvc%w|?^iAleuo%NnQb+GMn+wM@0)Ya?$;K`z<swajX#<)8ts*F^VDVoh1Im81Eb*>${s&0+#$!YcF(x|f;JP?~<mCHm9e;bcyY}j8uQk87n#c26>Q*~gFTxG#)8v;h9hrMl|7^|>~Xrbqse{N7Ep=FT@X6sgRP-~e?+5D3>F%Vo%_RvnM8Zy88jL~>7nPHl&c7=NvC%XK}4@&o&C8LBo^JHAi$K!zp<AsM_se;>U`;tT2oL;?JGl!@XL~oatRuV|a&SjRSrIv_@k|sD6U00z;yweeN)r*tK^!;c_VGh={biPzY3)zCIR;}W0tJIb~4OPFU`q`A(^PzTZ^%`1i&p;K_@(Kb)lKr8`fA}Ly>QcX))1KFik{OIlYWY*e#+*N^wf=nX>y?%MTcXqGPPyw(^jNLIZY_nW58tZH=AhxUGlZ$tqWqvvgu(i2dC}b<WHWC#e7rNN!DGnu7@`TDuNVsyfyT1&vuhcRZbZ^Yj>1Ie$Qk3M$E;AzbX777Qr5gi_iSazTp><J21_cTeZ7(iJ5;)DE$X|fshy}gHiLm?Q5(zS$D83=KV`<MRhN=0HA^c%s@KO&IG3p`H9X&Bo{c2kxi-U!(zh~Ha3ElOR*N=NnqOsM=4FY;i!Al0<&1aVi9d@5lAe>ql$b*6iltbOVyk!}F4@K}_F{ddg@iM1&(U%bLW>(uYVCbS{W6R4>`0P9tUSloFWWOp;GnH9KV?qC49yb^%>{ER;+YveNi{cQZt}$32*;|Lsc`Rhty*)^!yE{Ib<<sx{r<<IQP-2HLy2h)?l&|eDnSa^aul2R$JR}lFUk8|d2Mf`pqk!_5a?a3Hsu?v89n->mOo(<$s3W#?uHF`a}AGj$m-eC!={Qbu$;0x3;a)VL$5hqBwD^+o|q=vn1|GL3oeyQcVb*_ia_=Oj+Q<A_|7-_b93)cFgA-%JZ!Mg@^l5{Xf^jz7!mF0d1J&I1nPhshCWw7!+lCEMX`i=mL}hNBdj5Y%o6y{1Cp$KZG~dc;F-jNm4NM1ih&mRipQ`6ew~V}!yZ!%hFLVAZpR|a7DlWRvfto~qIDP$5sx}@m}U&BVSF_w&cwB4!OtX`0mE~521k~2R!&H@O&gQ-txV3Z6)c&ujhkzEVTe3=NX0<n(O_nEBXX@0cc73du9LZMu9efw<mk63gYl{PN!H+qJcT8QPC0zkOI>m{094uTXySAT2%X2nn0X++E0J4l|8!RSE!&cXz0C!^f{m6c$pu8EYs`-~Fs+H#zRYR4Jh>x3Y&Tk`LxINHx>KsQ5wXbPMY(k+Q2Ea1HZ8X#*&5o&Jlcs$+BG*@ypc7hx>bp#366Lq#r=FWC+)*Sx2wSoZr(Pp8#V_cIowc*Ia*mlB5sN_-=cGkd?PwEf=YrVq?M$Ez?_r;TG|?Fg-?oGi@n$nkk|+r=A_HM9kEwxs^1~KYD+2WNCKV;0u1);xf0Q)Mkylo^8E8fiJn)yw(1wYoVhU69k-L|hccei(u_s&`~<bkpxhq*_U?Wgt%chxpOnG))Y2)shHfa59$8ftyx)kzlB^TkbENAv$30d9bu~ZvE1_=FP*tdJ^ye0wJm7|e7Qa=rR{Z2OE2~snF0?Y_y`B$OUoD5OOGe%rYsbFjg=LnQYc4Z;d6t3K=5lju?ULJfarKSydNKRbifU*~TML9f44QQ`udemjM%C(>-2h@fS3;Y>Wu(Sdtx%bhFk12ph_wEI%k<;)=c;*b#TGN{?v7q!+f9IpEhqv*YTv`w%)y+(dQ1;t^4kJ3g?suK(y(0>;}rIwV)$-Y7_u8xQ(7Vj>>o`T{A8zYv=o!EZHP2Yc42CYc~Z=EyLnkGL3exxqxG|qA%?F%O&pr&)o#l%6zwpg(cKw_t^{Zc0c@0iwrHvf&L&a>H&!GFo!Fb-B8PU6LpyAIMdM(d?ImpXGHu_CJ?gS~IF`P{fNPaus+as}PPQm!mAS-E7NbqT@)KRl6KdXRhF({4tgLy5)j2V5?;!KW%G=B#e>-k#N~NX*^}2(tUCY!fs|6*@9%IO}Q6-Qpt96=e{AR?y9o`OfwmG~QofD7M`1bq-R3+hSqO*E4?d)x?+0*K>j0?*KavP2E3CQ+MtX3nI<0}St9fRfkC7*gAx9b{;&U=;UY`c(cOB}ZbIvcSkNLv$+WdyOIg+ghGkIL$Q<}*ZMd#>pyfNH&1Eq&-oJQh7zjKGCnWoYXDwvFl<mgO0WrK?QnY|m#5txHgB;<%LQSc&5btt}VF1*E+|tT5l5VG7k%IvELt<NDbX&pws`%=d$HNo%<n?@W+ZX<V5y#tUsmf8Z`<+7sMGocl`PZcnUM@%03L8J7gwz8Bnm6S5WF%f@lPv_uPH#Hemf<QAP=V6P$R$F=DeB5=1QfGbqD|3PO>p}a|F2*Q0XxI2D6+tu=Wr3@Fw`(#=K=YCLcH%RLq02TT4fNT{X4CRxgh`?R9tR1Atv+kAPUA+mWJFcxUq|8n}rg-bw@d@KC^IkoMffXjE`iRYWX~G(0g)I1)LkCOB#@`5#6-&Bp3cz$PJnu}p7eQP1rF$86>g9R+C3t&)q$_z|QM}LPdCMhu`Bjrq#25%t!FV7A(6Og`5*;PU!8i0Ec<ZHmdA5`1#fHn4$k>RA+g(BT+S9=fy4Sp~Q~eqdHU6qpC2_!u?e`h^+Xcg`QO?UJ6!xMVS26-B<B_Z`{ARnQ4Y|8o7>>zY%=I@OWzt}>iQhNO^0552Ex27VJT7p<&NYfLV2NsjGZTf?CT3<<Wl*Q$n3w7um+{?UTb{_Yq0th>Z?g9d)|IVqpF}LaS7h%;^_JvkX^|LE1!&rBCikqsRRwj}6pEF4$kS^o%ra7tAR=3>kjQL(Us@Y0;wLa$?2SQm1J4CvqdwP%17D^c*A(-K;^UX$=N{JTDkc{ZR_-Ls9Y-ei*B()^j{t{#RjwWVut{_IpyHmWvx?{qa9F=e^1u+gRHqMWbl#qXqN}%oy+dzv{x`H!5++sd38;9Q<nj_ui;j;Ncr{?|u%|RaV2f#mFp?HF(A+OcOq%v(hv&`9Yns^=cbX&^NkAoF!9ssVASOq-lGZDr(BLmRpYY)s2yY1+$n^s!Di=O^5+W9QTodyZ*gOBk!SQ4P_6k@*r<?c9al;gPoFK8#*>Uk;z}}reFu!!?xtLqK=<plJ@tZiZK;m^_;pd{tgjX)STaEepO+mja(>VhqcIQGk2!s7l-t`w%7HGT@<rVPLFUosS<rU~~pu9qS6Ip!%K(@v0Qp|tAUSQ$Cb%hP@3-4CJyM|)90-DWGw!$>WM5+x0kDH?sh^%4m8i2KNT|m_*%0(cqX#xSNHB*KibSVk%KE_!C-i7!O>T9M-m}{cL`feu_ix4Yft`f-wldTuf6((y$wg<FWFM`$Y)oak!Y@*;@aNU-;F6ohq>bQ1-y+U$H%MG)Z0J;3D<`rhuzkcc5)x(nkG6y~O_PtX^iRsGG#Jw6dS}D*jM+*nS=at#?pi=^S^%NcTOMX{sK)d)P`HS$r|A2OPVy~!5Qkixta;SXcP9_A`?&NWsxl}Jpwe*TZd*VI&D|kw%Y9$pnLJW#>{zP-Wo}{*f=`4JlA~aQ%%$ez#qLYiJ{cDNG_H<m-G&nQA@^*`{tT&t<jhLgc<?Y#@*4W+z9c3(OxKT9i4zg7+0fAmTGh?7}pn6y^un&3CJyX=+9l%EVY79I0dl9vOf}Ya9Pc-9s(L?TB23?@=?Hb~5d+@fe=2km!H+JxbojQTuw*Caz35I8~S2%J{P4ac~vBxqNXiChg^$ij=;KgMq*_dqNldmS+RxicL_T+0(=iY>2sbZ+P?jnXI@Ndl0-f(__s$2Y9k)V+ozN8M(tjsP_C8K;eY!k<pIIJ+$k_f24=bpSTUz+)*gt=oB2l^#o*&!r1R3B`<jqS4L!q7IHXQV?7Ahl`tARt-N;u2eiWUYsbj1?UlsWi#@CJPIt7i8?RhnkiwEO&y8ouO`7Nd$u*={rY2CpwYomthIf<{MYauyrMou_Yi^UGQQHPL_b8)O+By-Uq4DnyrFrDa$kHU$?xX2mZWg=z8~>jXX>w+e!_qS$wj(C0{EXw*5t7K~L>`MWpRa=M-}0(bN5fq@wOzBvx4L)g|hO!fIJUA_SRU{e8E-Va-HtN>(87>bi2oamn5%U2+(pt-%eum=ZUZJQ>%CnVpe&VOU*tgiDwv%i?GTBDtyH<-O&fI<qa8z;Tn2opvWyV>iI7HL<^t&eJYH%W8+;6f&zj_o^o{t9kPi$gCVm$;ng?iGm4|`)7$Kl8qv1naRGFre(T1FHJk*%3-ev(QNIVvoqJ%dPVq2U?>QHR&96$Kr8&!dIRlZ)c|Pi5eF^!4M<kltd?+0Co%zA!IX;CHy68trkZy$M&mbIC09dmvz|@7qWbf@sVjfhOxF9n1LI~hkTZ?&z*~VcZR1S#rT~}<47<~pQ4?fV6Osi^GZG0F3t+lhVzI!kUa=My`+=!os^D6hKL|CgiMRn;fp|U_eI?9N6Mg0F=Y~>7ptc5DYeIBN%f&1~=7i`z2~VE(kyzjx;O)+|2+ypE1q$CaPT2gNL9(|7R_2twM$R0jQZ+M7-M<*(yNv!B9L3I-aMhCpwXs5NrwlBPkU9g4+628orVz_^@x{l_B!~qv3NCC3YXTk`sS`lEqE?vsYW`_M<Dcf6l5kYs<+Akw)#bKXf}C`rkWCm|v#ugvck<4#uA(DnvYDus&MI&5cKxzCE)|Oc3U&E$n^Z(k4pvuBR)S(ENk@u`-B~E&NXz9tMYtxf3l(cp8TOR7$Ndid*H<D`dw!?Fe3Nn%2MgESlXn*H`f;%BKAREB<zV&p$H*d0oR%F_>~jg-ei_*jG_4y%HHqq-3bCxWTqrYkKl}`yl{mfaA(ne4O$)UQ1!;0wzsg^_Rdsk9rwCU!t7^8^Y~~2=)-Ei>v(_X^mx<CKQ4uGrhaeD9x<+(p)2+!^T7W#^uf(kWoAME{AgWX;+at*RapOyV)?)AdM|>^C7m}H!i+#ygrMz95_8;lopWlFG?lwe}mF?&cs=p_gYV)NnV^H2kkjtiG*WWPFm)!LgR}F6m=3w93g+oYq@kOj_4f53@eTAohCVF=U%S&498=+jfbp<EtUpuZ;e-e_<rCaMC)>U;8%(3ZKv#wevm7T_AUEiK=AH=ghe^^&M9eQO{bgR76?4(=!WnJeEKa1%m(9ZwbU2JSQ*0O<z_Ekr$28m={ciCtDX0ogJviU=@)<8c+ql#S}*R(Hfon;p%l2xnStX&~JRYbym3U5D&{>a?-z2?3<zY`}5B-Hae#aZ%7-@X|N0P7zfb_PzQiyahdwMlE(Y({n*ysmlzwwMHyanq_TiorxGzqsRPogm*!z^-_9L&0^6dDwReN0Io|Z7kjV2xV5VO4ylV@fg;Qgh=?^Cc>}7Z<nIw%2w6Pa7G%++S<Ctm6=*5$;#`Ii`Yur>R5p72zzLmQ0K%?kGNqoc$rXN&Q*kNLblwV;IsXrvrMsKS5=s8y-)Uqare(i>~rB*o~;`qd&t^Wg}&*(0A)wmu9s^wO~S^-ZDs9!ubzN*(bX|~G(*cLM7Ua#xVm~Td&~0~?5*u4=Vfo_wW;Kr9b_zl4;gyc{+>k>p|~UVJTbwv3*sRIPVQXXRuHW>mTQ=M8osT@Lv5}t+_v6lEC<zqXdU{SyQ*4yf(LjLz7<ki63i{{4Rb^cEx=s%W~b9BFn0w~D=ZfHwxpG)-yDhJV%zO!LUC)72moaIwx>NQ_Uzv?p|RyUKwg2dddKyNXF7ck>r)9gW4bdzU?5q=(l3}>VvkkOE{0ZyS_S6zgm!^|2`OOT<xr~Qd!5dD!DGtCp~wq2-#Yeb?m~l%@LsGD4g0cZJ$CH48t7dagWTWkzp!ub0W2HZof&2ehs&l#1m*S%=DvXi-_|4lbx&H>vhHQrmtE?W&WerNmJ1072<-fc<JiHR2(=v_`a28)+jdv5uQ1+(eW6o&g22Lw1NPmH&$Ni}-hE-;h{0j<jAcC6ACoo#y?(O<GQ2O|Tl1Mv_!X0Iz)(Sqt|R^0ab;+-r*IU^TN7dx-rEB9HM9$uJ1?}04gPa6UBugaF<q9~+QoE%cE`nZ;YwDZxIuTeL~+MuZ-;EB!kkL?c|D-r=Vx%YUP`wli3=Kl)t9=CnO!lRm)Tv(^Xjb?5P|tx=-woc&Bfkii|4JE?uC?<aD^s-@Ga}IzKmcy2X1+ns5xE&mIO^Y6`xrGcwRHpJ$POdz9R_UCO>tzn8K8-CeVvrc-ZJHn~4WNYb-)FQtzdzt0Ytb#cLCDmO>~K4_6|5doaCzYlSVHG^XbbYx6*QE0y;#yp($hgqIwwKz1-hS4Drc>rVD{B*WSg+QoHnT!o3;{_x`u;bp*o0!T65+Y(zA(7Uq%Xg~MOXGjGhzAa#1-{}|jZ3(bbG}uI$XkNiAzca~O(Y*b#y)BH8&Bs3BW<|Lr7K2UVXQ64^<#$&oCTyV^b}pCZZSkGCfEr5D)F54B%ybX#f#k~oQhaqT_5$_?lPk=>#uafn&Y7q;%j~x5QVUv;zn2Nd(kpB<#W}CEP9#qPt#_DUli%u6n~~oj#n6%8%LJOjwQm^6U6H*SiN&3uN1G|bkWAX|2tZh8YuThpNU&VR)WC(eaAD)pOV76b_sKP>9C6m5hy8lLys((zWP;zz5{nQnK_vTrz29|3xD4Wn$Zbgo!_tWTT}k@BANO0$;hOu^cTdv1B7OU%a;N#$;Bc|FoA=FS4mWsV$Xa4=m+ftr7slMK=QCJaQugjk^R8r<>o9riFi*?#osaD;N#%;qt;zb47O}nivb{42T4E*z{o`<J61$>#KkgSU3C{TDs9)B$ZPUuW;um+!+EQllwq|t2QHwdfr0+*Rm7saw%l+;oVd0NqrN+wmplcli=^%Bc7fHW}-X~Md9bZ8lb7x*6vR^`2gcg)izufOiN(*L7#O`yio}_tUCq+!|OZu)$>^2j^!S;$VPVRSB=Qil!V(NH|<bGH3!WvX03)|&)>33hx9a)}o88KrRV-g@~6z+2#Ili$gAM?BDiZk^(N^z|uXwkEVoty;QYbOkHYl1#CldhF3mCOCM%i4;adP7&#<W3HV%4K_JOyLa4a<wkoTLUFCIoy&#mgAfDC)K8XpX)|tWXfcsyHitT&VlA^tr;F#<ng7BHGwK06O2)BPnTA*;l3!HmJNFPreZ?x={>u5@0%2%fV(H4JF$k~`v$O?k&X241j-8xYN%13q?q5<gw8zYp1~XXPK~MPx-(2#oPwP}0Tb-7tV5bW^%+l==K>_h?E$l9tE0cGpRG#)KbH`0LDQFP<ul)u&MJ7iWo>G1JrnfR{JJDDjJIWvNHf9LKdf|(CbF8mM+H926||_EvX@bI5WM!-)zeRxGC$*)$l(#iDe@Qil>*PY78!imUvx3yz(FCKsk1vM5eq<;?XIvOhAt<}o^JTtXkrEJv}Z~GlLq@Hi7G_<FB&XpFSDIY^M~-3NHM=m@CJ=zD)`L~FGI{0*tk|*gmnZCh_&4E{&G;y$&{mR!~MrRgvQ&FA`gC=8Md3KapfAAuznikO~zO)F(90x@*C+Wt(kKF;BD1SI8F;7Stm60)GI|9U-g*zi{TPkYDgKXA9TE~`xjZ#w~H%32^JeCdLDzvan0e4bGs;mGX{4ZnZcq<<Jr9D;wm4r{9HI&FYcOCj+Vsox*j4{`n*8KL;hB4XDwjj9x$=i>C-z!Pg36#oMfOqLhXOB#53t(vBc$~%f((oOb?4CUg`BgI^DciZ}^8;mmZ$i)q%uavc%{Hh_!mJ<W=Br!MxEy0w2CbuB9xr<p9B1zzafH9unk7Am%eHXN`cwhbVh)?H;7D#fYb(uG5koM3r$@=;XJ68|f5IOJ?&%!lK>!eA3PIP*+-bg<BUx#%o-?%SI!;v}s}HP5)|Ij;Plk7)u18$UPPa9cesl@o)yC%vBJ}1fx;4=8A~MwtClUMo`e{GGV1qQXhF%uEa7;5yHGagt@2dCtHTL>)c5+t)_?1$0@Jtd}sw;6^LIA_A0UECnTqj8gs`Kw;YB9ECkqvcXG_W*Lrws((88KWGK3{OF;`05m7f2_C;#%Jub%lrY96*am5(fd$DFS#m0#PYwnjoE>2F331(u><Ko3Z1kOJsVY^|rk7~B1&iJTiIen;c5Z$`)@bh8L=4=13!s1}_lbg_l=xQR$!7KJJVb4cK3zCgbObM<_@fnpC!Po=Dn~8mAI`nz{Vo`W5kBIioq(|pBJ6%7r(i#17>!MJh1YM-|DEpKEOU<GR=l!rzlcr-`CiamJuz(n~e6>EVR^iD=<q1b4rcUQa?>;x$5I1r|qQPKAI(h~gETKVYv7;@xXOYfUzO=+K)4Q2mgzWIu!H6XP);`UUWsEk$PezdYBI6Cy`?ty|AZh&;aoYc|x8)B_uGXSvH-d@Ymv~+u=04V~Zo{~~`~1PE1y}dWL<j8Mz8jC}@5^QfSXMto-Q4>h+*7D+*lzCm%L;riXzkjFiVza+BTmL2j@WSZhhoe0DNbZ5x9%cPM_@4e51YNeFicI4`-a$T+h^`S^tPNZ><D8giv1VXHewqltCzgalq#0~hu+rj4^0m?d;LjizX=QAZUoK#jIY#<>;@A(Z@omHGSA!pywRfelg(3Wl17)!zeF2L179bye9;Q1FMrZuHv;{78;IWX-dLiIt*=k18_xBI@2=S|^No3N|MrIfFZV`N$sf*Kim@SKw?a{QZ@;K@5a9EVH;R%ZwL7nLM0K-}<08WCH6x_-xU_cpLqXS!L_~No5kCG9;r&KxBHRRH{ey(J3sRd}|AVfZ5jS=|zrn%-S4-L8)Ylfw`11RI`1x_As|fK&6uLcxvS?iH_+_tBO3?TNn77NQhhvET-+*#gTK^-9)kE9I^sCLr;<M%^_J2`6!d%1I_`{$}c~3O{O$I%A{MT+C!?9z!dAtk5+zIy`ZXWZFYeD8efBc)Q#Q(jvkK0Zq*nqhhaw$6ZiWfe>9JR-5=hAPU>&H}pc?sXq2F&rZ6sENHIGJndvFz`Kesxds7Xn|a!s4^8<--U+-7KlvC!=%M?8)(?&vE+`OS3)-wcUN#`ZE(*f=2h9yec~WssHO=|N1Yno52<'
EMBLEM='c-lm~g>&OcmM$7M?%mm)o}Fo^?yBl8Fo~JjmMvKpGc%cO$ufu;Ei+cxMcqBKH{wOSzw&)4?Y%ET;gDS_`<Exr`5^OTs_3uQ_4F+xGpU`6FU@E4^yD%nqMk{wP&SS1Z8LY<#7gU^5zQ=K89gnvG{0kH<CR&VB(!ssU;e!xmDl`&dO+9<Njm{S!_TXF`OSc^;pMjjf{I^y>|meRnWu4i)5mKBB^95j?h`cw{CZHLWxb5)m?tj&ft8)NunsJoyqS^K&O}vjHgvSTHRhg?e&pcc1G{E+!OGsVa1L$k?DAY@Wnte$&#ba^>{sVW#ULu}gd`8!EB%=2*iNtcgeP{+X++WuitaX+hGEflT5-Ff?M3C|gtFq|;V0)Q^=VSWeg8wlFC7NOr%CmBLV<tkhr~6nAa9`cW3paQIt)v1GK*&k)q$CDo>?4*#jT*E>E(9=(yCXiWxjOE-WMF411qy&W5?7p>jw6Lopa(8mAt}ZC;!mSEqlcnLf*<+*UcX~cm*rtz{bg0INL@B!l<PEvbDzAwQ%stIYbHV!p0gaq<ouRURXCUv#X4Zj)Jg<)iYTGbJK`lLfbWQHdh%1hiKhEr@#KL<rj9MvSSCc>f($OicVNm_X}%Y-XJ2s*<7ypB)f+BPFRZg_oI@1Bc<vWpV(RWSS=u0V!rgN=PN!jo^#*C*fTP7MjD<ou6b9m3kz1>?i%gHCD>kF*fFv4CPv=QKeBTQcHX+4TCj6cI{FIh<tQfUAuN8;Fe<Klg@d@F?iV%ulH2U!AR;|W$R4(qM`6L;rnVgv_rubnojsbwzZaIx{q&b{YWXZGKTj`SB$S<yY#RTjPudAf+CI@JEW5%?#TDJCs^;OI#$+|Gup1ONJc7DkrsMo-5&l~8igIT9ft9sy<7Zb{CBJyz$f}2BTlxhIA49_n@jr42ssY)tlan(u_e`vPD`(%rTV(x;{4cmfJ7zW_A6uMD>u6!s`<z{{W#+`S^Eo>|wL(d*P}6$)x`B~hp&q#;n1Xd3HEW=;-~N4+P_@Gn<bTVD2NTwP++k9U_+vz8N!5Xky{(@uI#_2(<!Mq;ba9WJTnum!mmOFcYr?lK+3cQ?hTs=$NPc7vZ*!HB)h+Csxkq-vj)7Va$}uzqyzCYpx<vTEo{5>&QF3Mm;;*6p)C&p5NoCU~yk6Hd1Cnk;TJ`Yje(_C4(~n38A>nmK-4AeEUM?P^?&h?E($lB}@$X0E{MjF?9wFji_wX)Ls;Zlhgm3so6_=pt7u1~G^SJ6PhN@8=+1TThW*8CUPgESNZctiu@-?(yyvjMmANgPQiq;8w(6^0LJo&nA2KkRr<11cAPTuw!y<q1yLedkraM#G(!6;U!3hK|>M)sbS3;Y4vApScR-WI~UN=vR#(t27}Pu;chkpFlg|2On>%o?fyK$Le1c{4u@V#qf^H!3@gtJ;2kJ0v`|Gs`aaX+m|LRu?_OLmRW^<&R=AM5&C(1f^vcuNRS=xHwA6&k-#H50CicA$L~kb-!fCNJ}owZ0Ko4mw0=Xg8DslpyKGq4&H%7aD-yFaW@Sl-{MOY1OLr+R^1OvYHr>*j^q@S-RzQ!TX74fLB3hn+^#R4#l!<toQGF)v8x`zSzOlea0gKZ_x<;suwopMbwkpYhfK|NX0h%Qc7pO@LfP^P&*I9SUx56tc!Vc5M%&A61*L<CtmzRVALR2tg_dY1Zb8Au0{$S9$z@vJ&IbMz90XC3R7IqXoqO!!=d5fXPctmrS)=8x+&v3BvrLgK{JgQsK$7p<c!)f}9}t9u-!L!|%L|wS)J1lczP`rVG;uc8m}%_-;=gC+W|kMyx&`6<i#{GEB(8XQouGIaMeea{J^?aq6jPoi6r}Xbw7O4#{O?C3gbQ3e#J?THQ!&?s@8WtE5NT64U-F1HR~C-!+?_Q>VsU22OhyF!$7AO#tX(q=HM_M+-$(J9ndy}|3^}M=(6U}VY%F!cvWk=QVSlaRL*9x&KqaRDATx?d&lB=qkOcfHqXrBjbik;~q@wK?mK|*7Z~s|x@CG2Suxt=S+H(<qz~ixn)eTD!|6y1*j>?DNIG-55{4^>>{PBN*V|#`L<-(6n>ASK|j6v<0=vh5&eT`EINDnOBLnlaqJ*9wY{15D045aEuv9LFElq0vO>{klk{~e)5l278y00aSlf{M3bWK0Lj0dJ81aqR+LAmY4Da9|hW>yDANYvm$;0KDCpyz1qFf05*^pa8>1{0C9_C@$YKF;1Ku3>?(l4FNqk)A;wIlAM{Q<GxNBIEXWF9wfC7{5LZW9fGYj#-@>8u!5IaC6}OJVedIayEgLkT_X)MQg8_l?d+6}p=1Bl4)B20sJL#3-;FBEK}9{jgu=hds%ma_KO{Pj$%jE9s-xoK^g`lpSbn#@cp6h6=h<)nQF8M7eqlQxzR50v8cw6~V;i&SlhnN2QB--JP+ufeoq(|H5wwG%QB(@?&<#p31&214j{B=k{9Dm0%v<o-T;zXZnRe_E07#GBJUj!67bSpM01j*!XyD(9S3p?U&IkS=l4=IgKY51$_ygDp$lqWJAcQtn>Ci$bfz34rU_Yg!C6+1MW<nYGUkS}D_&2*sW4-xLplH>{M+uZ{Oe8t*rx_I2ef+wcH;l<jUUAJYYKQQ^{80j*6e4dCf9RjGS74FO2Gk3{ACxMfzUTsxK_2iRZwhYVx^5w7V;1pWoWfm?q`PCRC6vAOrQ2isL)mwKY&$=+5BANECHqs^_POr;aANIj=yE>kaYSAMo~KpF0i^xy`Vwm4EFmvDIm4(7@gIhSRR?RF)Xcy5w{}oI!5_(WMpJUIhha(4!LGT5t)LM4XAqKHCV{JhlAAw>$?rCo@$iU0D&oY!1%E+5K>w6H0#w0{iIdTTXZeRV{*jA|j3SYD3o#4zkbK9;ICcpTf5ZeezO_c*USsL_?@%=eGV&ae$1Al$#cOko2|54;7ya^myC8-cF%lr!f(lw?;A?VeZpX@@zy2$-=)gj41V!Lq=pW!u$;GL9$U`=~pc@5pzU<<FngK`9pU8g@+$gCm*ceO9SJ4#)lq5<Lc~bUDj~v_$-NLS!RgY^1+xqiE(`Ct>wsKDoEst&QeZ&6Gi^OBg{nQP8>H9wP{Euzl$8O;A*znl$eC!6dz``~EbKCQ&7ksKYZ;STJy#8uWca~KSqmrtdH^rY(1Y!y0z~#LCzUCEu*wQ15z_Z6z=6OPSXrZ?Q@?KPSme7EXFO%wiNCN!tgv7mopcxQD+9Cd^2o3#(M=^u=qZqeV=kpF>M$arbxlnG<pU8iRx2j)?(P4}m`UPZuGbF`~ApRI5U_?QG33-`w2-12Y`-$?`(UAFjRvu;n(}8)J;y>_b&&CJx;|2Z&{%o0;3qSuGgm;4=C&){T7dWmHfyQG(;UM5piAQ!;Gay1~TyHEBXmW8+Q<|C|G|f=ae+exy3KkCJ!I7Kah%3kYx(_wiW5bPjK6QQHPGd(g>2<~XsTX+a_&&D1`1;WDd>)2>KZ`&0{LdZl$FBFw5YrJH<;`PEQ`7t0oqVj}ntuMi<-V)gKev6?1>@P)3dmv<7n~-Q86!<H|GE(nf+LzpOEaZOrbY%6(E%NM1>=|k<p9hd#S|xY?l>mzq7YpCvxFKF6f>gd{pwZCp=P&?G*BCmA*h(i+t_6fL=Jy_We#EkQ?qNNmpsDFRVwfw3LKcc2erA%h-zjRIlpBM3@Djh8yCzAz@Mnl+4WUAejZl8hY-R9WmXv;$!kmmkOvS1<FLI3JHX)0eBba2j%@UjgH?5NTLIB9u7n&S-+DNZB}jlR-3$T_{oe_SK+P~9fTM<ocjDwaRg|cKUBLi%^`AR|k4^7W%lmZ@Lg*gb9(=v4IUbwtZ=(p}|78&RIt=57p9g{8$C3Mn<Du!qKYi@_@ZoQ#k*}jLK8(!Ahd=j&w^chnk2fD$9{l{V;reqNyQ|tBDz5vAs~A(CB$uc!{!#;&d&OlttM4b=-SqO>A+VSP<vff?FH`CPfG8v>y9F?4!-xbz6ikOY!bIqKzd59DY5~cfg_Sc=0SgH&ZF`M+>=0H0VyMlco8L=lAb5&yFeW2U%A85^-^kdv@_{hI*&hKf*;VR>k%@!{@`HB4vpXh8DGH1LbWzSBocb?J1oRJ76ZAiX=&qFm|BINze8B}bVY@s$yeYZZh(C+~;*Y7vjE~`N((pTyyomw;gdA#xCHppR+QPmllZZWc{U6${=brbEaSTa|7lMi4-&AbCoQI|ZAGohO5l=+&q2Ye+2L3!t{6DuF-%jJ7y1|bv&xe-ts%-q&@sM8yENYXIA-`ub1s5kK)X48=F?`^$<Ew42me!X)w7hwrqL-9GWHx;QqCCAqNX-)m5K@f1syf(%koY2@7{`@}|0p6I$DuUD!-%}@<~D;elK;wCkngUA37Fj`>V>suf#eWv>gRwqh(81~(jNS~2SrEhuz<)p6Em?ihk%RcegLa(8ky^Bbnq|YziDLS>#l_hITTx(gEhc(WXSt@yn*?e=6^~%pIn|7&i~wlqja*)(u?hhi|<8b4Zjdl4MaSO$w57cKlBgy7x~`^h(G}sn=9=N?T$}+RdPOcfZM*ONq7<GKhER#P1lFX6aZ45JN|FO$Y(@&f+Qc?z7I{$$A<sBV7@%ETpU^ZyN0KV`|j9sUeG@_Jhv4G0*(s$+z*k`XnPU-PXqEoji7>lAH{BJwn|3(?KFDVbUd{K0IT~GTRR~i#$_M~sLfp{0S9+d3xcb(<}5xzdzWAs76XppP#`U!e@ZSM@;{(iK#&WtS|;iSv8bG!4Yk0^Ss6RTyz?3%*#VJ2ytH-({ulZa{tI3VVhN#^QC>vU?}6l7(4Wvb%k#tntWc5aMDQC~m^Gq*^o(uTu2tHUe?c6{#o4?=M0@$&2!v&2_CwOPPgr+x@umf}6BKv-BIFfV6*>+1-wTPLIV%C)S$>toq!+lYI(|QmB1&KSVT2B`Lh|3%9f19ZhVvU@*zsQ;nQo75&6Fx<=eA>-oRyWgG7eq*%*s3f7Ge(>2yxPn%J3LxDMbw$0NOIE9d2sxk4;Zi`*X_+j<_tE9y{Lqmg}zJysg<kbpy{GAO1RK<axp@pSywUlC=?&45G5KTh#PRJAN?`^?rTjETsY#)dSL+g9ZMrcu*IdwqFF|Hj8J1nuTMR5DW_!wryf<8hOBf=>M``ggmeKL_jA59P!WF;2b$6H?Qas<&f1Yl#ueBn)xfxe&5bV{vWs{VdWcq>sP)@Xy*~|l#ZISak3DiI$CsT9$2(x0C#XvXqf8*r})>u{*Q4=RfcUxNxHbbpoF}lauR>?UQ~qdu+Y0PStlyFJTN=~8CoO{0V4=Fa-NL6AGkO%{&^P1w>KsGhq|}7rQ36G_H2wj3q%@a-^|F{$z!9UcMJ<T3p;0ngytkyXhzZdtBeL{jD#FSL=cB1H@oT;z?A^5&k{rfTyAS03dZNU`_FL#Q$LYUzOSbd{5kwl`~;lxZ5Re{ed_x0kflkH!dKRvob#CMG$|VZ@Doe-n=5BYc{?m0#Z>TL?T~z#`7)tr;d!=K7l7@%7EW@Ro?V&S*3+PWU=?94fj@i1-SejS4>f{O>{~c{79R3nIP(vr_qLgx)>HTG!hq~G&_1M@B})xP{19vcTw;5qzhOFH)3PgsWm15tReE}bI`<>=kErCFq`g;w;CIO42^aAP1@xlQT1dKUq4d_(-+&$+FAx}`1~Ve~KxvE}uRq3-KZen9&H!y+4NJDowD{u8o>fq=^Zt8X$b`Q*Qx7RNbn`hgeb2<)vp{kS(|Rb_U&e6-;@=5~Zr2x^elffl9-!vs_rs#Q&84QFEbN>oq^C)FC!rc|X&;NWk9F76gc?wWc!6k8hG6iUnjH`MZ4kRVu?@3}ql9Xd)D%7JA#9zKcbnCo#w0brxaAXd0^*8Wpy#|!t#WpaB)lkr1E(;x!q_p=j_iV3P>O6v@Q<BbkRT?g;NT<jhj!MsfqG!)#ndyPS~cr6LY>i3z`q&j%vBnuBcOa2)yzP1BK})zG<+bYrNDoI3!pra`Iv=*Q?z5|GG6};@h`jhr!fd@#W<lx6^v7ws)u`MrMDvDW=j27BXNG}k$?kXkY>nvfB@e7ej2+e+s<=_Lk}1AyKjOKW8$&bS16ffDoo-OIgcFdO#==2kAZ;fN<PVsiM3~>MHlBCO3Has)eVV}|EEz&*}<u}Ie_tYPy+vTomTaOBD}dt$uHuHvXg(2R8^hK>s{T&zK-O4FNjJc^++_T0}n=oZqNT28VvTKU@iEh#h|q17Z0LJ=+D!bwB{3?##P8Spst?#TY8NP{K3PN@OTzZR5QP8W^ArdPCR`0Ea*>^0MdTqf2pVlxKUy@jZ8SKbpum0`@^;gg~QG{cu+VSL{+lzX5Y#stNkk!*aXmSQ28#cr-Lc*ulV61{-OobEn0Z-zv>>rk(D(FN}E9uK}F=Aiw&09vapU~nlFPeMu%|`T7-IRI)FA1E%?b(!@ccOrdH`t$OW>hj66ZXO7M{DdJ2kedzC(2LV;z@uFPXN7)Vz84)wmZ#=uO$m7B!xp%UvJ9=H<XuxMvN=+=EA5a?M{dcD2`4?d2|E|PLYzU<<TViNMnC~#g{_lup&?7L$VxZtMl_|zwJaaXm2j2_#r>#Dn$Uan@B$60O1E2y~zm+3{KC_I8eSUQTz4=rp|UvP<1g5!4bwpJ+sXGCUem6kKJAiVLwNPd(69=jTlZi9~9Ld2i&vPZlL54%i}Ec~=(VjVaII~Epf7t$UkE55t{%bz4GY!IT*rIe8BJ@9AO3dn-(Vwe1~jaBNli9>t&*R#~pp@jt%R1b<!1q}}$;w|r$9w#&pEiXodumf#~fNa54xxPTjcS3{gVk0bDr2iC9k(IQKl{v80p@S?WqDZH|d}k8>LpyiRM1^2O{-Yd_|9LBCV-@)(Oe|B)l9}u567&fS#V9H*J2|Hak&A!g;9ex;_glJlPyiOVOer9M5&x^Kx?*SFZ?BvZB`IOP{;nOCj@Os24~?MvkHp!9kTcM|^({?4EdAV%JT*Ptv=VOXG$KC@Ls~!%$%YZxk&UC{{^r-r9lKDNQ20=o9AwUcjW;1&{*jXp@dI@P{73#H{?I=~HxC0m0O76@!MVu(Ew!?M{KpIBfKUT}BAVIlH3nG)T|*&oz{trJD&jv;sw{lnTBE15v+&5AxBuA*O5sG{-^(7t0^OLr6q4q`vg?Kqn*6`6Qpo=)%^~wYwFABN#j>AI1YS^P;Jt}1lbs{P8K{WNLHv>b>1AkR3RDD<Pj)V14#33EF`|u?nIorQ+sHg}a5JkcCFRG9l&WNB0+2@$vck{{3W3ad6a6}+97Sc9*+u04Sppdg#+3F#f~H4sl~G@$)QzB=@%p=(n*{d6Mt?lCer^T8(L@w={V?EPh7r{1UDHKO^s&9};gX#Kued|@Uw9>_KtumIq@@-df;}T0N_*GH%GtOW1$k5l?})7Y^Gd)6C%+by?OWIrN5I=&r2v1jdKwfy|NY;0ty}~@yGn^J&LPx@c~~=(T$+X3MYJJ207O37Zz%R@{^Kk1v)~l$T6oM~|JI8r8UZOXzY~(ci=FMS-nSrWe0Md=QztNWtQZcyKAf1VL1E59tNQp*aV0ldKk<?LXCrwKe<U{E1BfuWC_Ug0_!npifI?oOKv20*bl~Mfmk5qBuBFN6e|Xr|!Jnc8Ak-T^VZ*~Ifii6Dn~aLA2L^?Mu<$ygy2>mf|8F;!8g4#j1bP^upuYNdRO?w()`9a%sETgRr-~cMPyBMzeP6eIJ&k_q_&*Ro?)uX7wE}`p2rgJwCVLzLJ^zhYHIuV&4y-JaLO^c=ZJPhUpQ-*q`~gh>*nJC&tiSn$WEH}~PA^j+ctmqQW^^<n?2QblO~f4O4Yvh>N8adZ$bXaxlq#xY&nAFb-kAKAV~=>p%x3=f_kLVm_HqXiNk1liIJP`Zj1sKV=brz+E>e&a_YK$Aj(?a@wt}K#8*A4{Ex9-)7x&P_)Utm|=n3Z{f7Vy#HuY4zNBkl0fpWVLW~&skd1_%y1|`ObfThqsG4;EgnGx4gE#jGeNC1fr#RY_E`^3G7xEq!M5^pnV1o>uj`8=rr{sVBxx?fB(j3_QMs%}u&49R%!|Bkc)gS5SZ5lrr6+ahmgeQE~a4!(|~&rl8+&LBjrbU*UB>F=l2MMw)Tzw8k$bAOF!Nx%;sTma6xj*83#i|tQV-gd~MI;WS=Oe&YRYhsjrl4B=X?AkMNBdRxBCa#q7BDD;#1*$XLqL*P6VOX&3wvmAdfN&B22`*7V78`4<9Sau#h4_GIK=<^Qf9pq-?T{FWaa**&W`3Ehw}8t4q|g1pQ`>)*TkR%f2u{P#uXzM}W?CmKtNTUA7WN|ZWptU=j;eOoNX;UVrun~RpaI;-Dmo!w&YqFFp`#%F7!j~^L%)#KQ7S(1rilv$c%GDl@%vFl$1fN~RSiGy*vhPWMdOIL6A+A3%A0k~c~W+>uC03bh<wA%J5MQ2EEE_+_M7kUA3+(tpt$Dd;&qu`B0K&b?!~_Tx#|7mERI24S8Swyo31az(9MaZ9g~b>icUl&pZ_VKp3U31)5qSoa1R{(eKUJgzfcRvvdgpJUszxyJn|p<2cKz0<e03Sg`d#A-!gKSIPa5MO2H*c>*k|m@r{WH2NZ81ut}UJ`45;v{PA^%SO!=;)(%nNY=Zx9zAxH2&4}cw?0jgsA37f7KjZ{#=7+8ij8=~;ch=_NWuOB)A#o=pD>yhcp8yu=#L6c1t9TDcAzO8J?zVxB2hM0`P+$9~H6#2ZS-}JTU{HB0pcP(>xwA&!HM7CLDII-H@a6`x-^Xis1qkD1S__w5_X>*+-dRiv12~9DZ#R~Z|9Ibv!YPPgY%kJExQ0$tNqhO1PDlzaIE^YUv)U62z3JiS*BGeNl8b$_v-(i7!K{555ef03O_oZCMk-kcNfoAPh4ZUlJ-26qD<^_y&%{Rl7d?{6I*%A=Pnr!}JlK{)J7>?#ocu&o^av3D?CL^tnYPGzvuEY+5w*FHSYANF1A^k(1>`?zJ5j#}p<qTf$>Ki)C6ITDV2u$U{Gs&90^`+pp!mm{`?6?8=6@Z85P6_IlK)#jbh)zv(gzfDBeFqUhBEoT`CoK$YHraI>t#?gc{U>*+8%+0S^&ae(swP~eT)kt)&atr&uHfkY+Pg%;=gZZZ4iyefd5rdejG+2{srBT^fIkEjj8KC=zpSru96D;<UFlzdD+9T5CK27F@ZmApAd*d)?*_|&Kvj_NhcsYi>t1(%OF-*$g*3~3QFN(@X3qy#mBP!^B{Otwmx?}&pq#L&HB`K-<RygfMl8TI-(`o3@ME|g(rnFK@}t65q~fm+3fQQiT;7RAp(y#S^p7i=x8}RH@>)_p#73vMX_@>)@Ug`EbYQn@FVP)2uM(jG`2Jk<S#hIa9(f?$>n+Q#V)j#fyQ|K*ZZ>Twr(ew1LrbH{?Gjo4CW}Su6bD{pBTi{3yaCdAKClhljU)E1i$da%F!@>@yOpHy(c0QB298c_U6duGUP$Q$|Hl)%>)0l%k!<UVqH(mPvXC>ry~A|Wf~Z~;bM>Ch^G=lbP!e`;SY?|id#62N=7jm{4ez9I3}6sQZ6tGAkz(sLB}<(h(G&7#myUp#gIUQunf|)9S}GC68x|imURPSviTd4Ugr!?J=m7W|6N&q#uPN&PBksE#@mH{v$OV0^t_F~Yh;(aQnKsn7D6yX&SjR~b`wj$pB*E;7L=FV0DoFWI~&)$hsQLC=it8zE+OKdo$R&{Z3z{sry%&m1VR7nDXB?2*5(>(!^DnjX4fG{LB|fsQEKJ6<9%!soexX<gv=iVpKIP$T-phXT0TNdc$k)---ksFN;+Xl(MuX^PMqv+NU_3w9Z=7Kq!4Fh3o>WNK!u%zky&450RQprWD4e>NGo2^zKvgW38wlVih6yGt>^s)|4a7A;ky%xUQjkl%1Qp)x#w{LEFGeMM2LUY!9@OFW)|U4+5r(_4w*`Q`5)Z~u?C}v{35kjckw_6kWVEiXAo5&{#{g-PtcFbFLP_3Ckxus#lug1|3%rF56g1_@qv@{kClB=n5JzLq%t2mzaEsMkaK1_AZQ|c#CaPBlL9Ya_KOhzO#^+`#MN@&Y#102KUqB`rX{<*z!o435CAbp34jPPdP-P5vt#8S`o;CkBAhaif5#!%af`01&W~O9b0<hvk6Ui!|NV)j>KC*^;-;T}m08+Zqh__UAVC5SNi`%8;y+BN3l>__Csk2@@~h@hq=y9jsnvi2fDd^CApvs@{0IIVlhLt~i|?UVw~efQ2m{QN4ZO@wu8{SgvxKrAmY$R59LQkxFd=UR#8r>zDy5h<9bKlCr&00U=1My##bh;o0zmzFQdxHMnQy)W)ZA~a48zjv>~h;Ds(S^9e+xhqg2_ViOCC4%gOEIDq~7M&KGa>$@Q?lAZOwBSQ#H3&E)H!cULmwi0du#dYo*m&Ci;<6ctDnFVcvmDM0V~OX=&{&{A1N8Y(^Ah$quP*U;%$N4D=l{D`)4yWI<8_e-L)SJMteA6hK5af=#^CD)r*n^4N0Tm7TjDLE6bXJ+VTYeQ5i?4ai#Jhqm|fz)*Fuj%<u(Km<WZR)HK`<nTDD0Q@%m!e)RxYBL~)>ud+)3d#%UpA#49QzFX_D+|D%T_dC55bjR&4|EavCleit>&T9@r*ACJZX0M>B8LP!R>2DA6@(4&=M0nU<$+t<At6}i*v9F4IrrN-l-}*e;!TzqF6g2`SaNKk4<a(e9|n-}%fEq?uQHmlmC^Bwx&g^#?u4zN1cZWVg}J*)FG1EGn3<=T<?ZEBP6rhFeH1x6cHB1|PjCkn_r8+_9EMqVZu|2tKHO{0Oq;I%<3)^^i;uKH{E7azG7x_x_NIZQX1yk@Zbk-hCauR;7MK^ZC#ze47lYI(`ebQ6eb2@n=S>ey_e0b1JApypO~vu)|I{N))_ueCvFh$8Rml8doOHw?h0c;H1pmaz?UT%u)jT}RNDg!mQ$hkkf11QIe%0)bfdZdJ*4C_Ca53!d)*93==a3{h2SN@6fqXc2a1sB#HQKcQ3i%J8vc!CeNS>z`!JeShii=Zsu^K_yk(GTOBTbK0H|s1RKZgKLsSixl^OWk?!EXBmqnKg<{qxIz)V#bdvc)Ta@&x|WJp4lolcWlvX$|n_BB>ma9y3YX!@JC?ZVTq8LEzgs^4KJMZG;QD{^|A{*)WA!Zu<9ZtfEVFG+DWVq5$n8{yUTYw~80O0A3Or12&VQV!lHDgMW7{ti&=E_zz)8ypNehwqW3PE$oP9cE`fLJ+Xi6c<@5b<IjB^Ms6mmc)Bxnb7bkn<)b)!4M`!)0zwV4JFs$!F8(kk?*;^;q`Kr}K^ymDsC{nLCA7-tJ@WSlHWqvq9uiLl|8?l#r<Ud-s`mveANgM(tGL`9BV%)Ab_<APMmY;JD+^otdFW3q>lGkn5GCu+WFb1PgbUtXgT>>I!opEhI!-Ew5z$pf3Bs+A9yxj5OzVfmouH^6kuzR?*NaN)F3x3g5%EX);Ngo7ZXW^n@JCTaFCe_lf--pfYg8cEC@QYFxPwg%l-?iX*mMWy;>1Lj6A^@p?Y3%tYI;cvgbjsEhqT5EAb=rE`wvfC+_F!E8c#3J=WId^`&Y!j;DoEC#g{42KhXA0!HW~G1o|Hnk<`v2%_8udAh`V6bC>KEO*Ubj(*=COyj6RLY_F5XjHXwBC#-nL5FiUtgLv{GF*wlVtcG83=;T*Cc=2j(A@o~pg{)+vOpq-nZV~by^tx+e!<7U7p-YQyA^4X#vNiZb_L2Sn@Bdt1BP(DCd(+DYq(EZz<3M{A*>$zCJ6_TcJW9x~0X|7Nrm5uM08h#uem5W-Csl~QX!gY*uDH%>JCK^G#hR0g{6Ds_tAwM)h(B3#j!N<SF`>hdY#f!gydsR^_SlTv1LWRTY+oh~0|bg&p7Fk6+e|sIvrk;Y1JZoRCrc2d3yTf?14UGW{`Bwxp^$JJt4zuKk5GDf2Y=hl1pj9B)G6~K|G~m|gK|ideE~*FyO3B}=<crE*Ii)$`v%dRD1@t$<)&<FhQ&}I!>Hoe&L}z9jezjbLM50VRu-(xE+P{mi~#*ZG=PoSk1LBdu9Es9FzMd_?BgL3*kf?9gMa7}L2Ffga)?jx@3vtfXXO^GtV5@m?8w-8IU97fD6`74NarxKU9#Oqx*w7M{h+WGkmQW?A=!YI!I}a8$8iY+K*hy_MkSq8VaaJii3s!G{|HI&u)W&$2yQoY!2fPoRxmSADV=}>{7d$KV{#Ay;y(zGUX*@B(F}<%_H>_sIdH_i;6Kk3hyy8vV-te5Yl3ItPZx3#d`toC0MzN`D)GN155G*7fY^Xg<iC{ib9x10L%46_#<e8>^L8Hi7gZ2nngjoC7-%USHMT_AvGVpEoTs+$uI8BTUVZGqXZgN#0uN+)+1HIpAu=I9Pzc?ayiSC-vgj7=t}YB?q;sR<<|5gkf8f91f2%I8boR%{5~b`B6dZgg%ssN(#UegS2lWe5U>?|cjewYRtD0E*76x=L@sbX58~~0cYhalrGr<44hg)~^;9;R&@C+rd5EAPmrMyTgdLa?X|CGEN6dqX_<iiMZK#2GQ;i)hFz2@bP<0|~$vxFM>gWmvM3KT-{M^PC}!Q-}}7m@Fo8Fd%;BBnY`X)ce<K%ReHq>+bU0Z_o7XYuK#YBQ|{v7Wd@Cw4ZN>&S*IBHKoYJjww|gX{>nxI1gWdDgm)E?sz$(a}lsxq%j0oJ%be<q7`<6}moI|Aa1u9o{gqH_XhBjlgun4u2hgi!9Q1yiZNfhmQZIZ2jB~d??#HF)2b(b#v=p&S_i$V9A>q{fMj^6g2%p<UeF^(ZPoQ9VL`%+DqWik(~{1j*0^{kX~Ha4ecChJ=Ih4cH-3XR$vah;NT=RGX)11{tFWXq>5{)M$tO}JIvPw+2WV<h-eoc+Sn%!)^&FA45pjtpC#!3K}14Y*TSS95}yJ7L*ek={fLwpLJlR=n1zO$kK%>?86}{m1P@!fQCv0%;eRRijm&XEd9}a#r8{XZs@V|yPd(B$GwltVU^2+pcRbnfI+|=MHG)!1H(Bt+0O7v^62u=hzHjE{pdXfLGRn_ME!kL{`Y*EosHY(QaAC-QyurLAmMIwnqmopAZ2PD2$LrfD46W7A+5dSOgZ=>w-jjW8|Hq1>pH}x!vk}SF`ce+c)<i?7fj>1bzv&koxdaeDh|eIVP%Qim{a^74Pdp+hOvIlwa@%<sV*NPC|9uMvf+r_iGXPagM4ohUa{-<pwUmyrCVYQJGMNwjxyUYEZs-uMvRlv&NuerlvKr+7I4%SJ0C}K)fd3~B4ifu3tpU_?-uweP0jWL+N})f2|G*!zoflIQ^9$J!6yX>4!qOub@2O0>1@7DKuah0U&;7ttD|T0N-BhfYk#D02z5*Gp4lQ{*vmH}y8EHpO?xBq=O~d)31g3Im-$KWT$TsCFQ@ZeTVrl-!BY^}BDBppLr~dcIEdmPRRdDhX+J&@%_Ng1WsoJL90@H4^W@cG2|NUd#^V9|wd8eD{Uxwk+gSCefdoLn}<b!%SurQ%dQ2vO2-OD3AFc6|%!C6`(eEScdVg^r`w{cN-N5pC|OI}Id&fm4bl<{^*`!rd6Bc|R=-_X&3KiQRe=wyhTkZMlHeN8r2{NPh{CnD)YNQ)rMSCfbVG4da&ex21^rO93l{4dCY=;4s~YF#@{X;`oSR&{fFLCINM1-6C%0@T#JqFz)!U3>ukjN{5dT6tG>eCT=a>R{WzL*4%8IC)*NS@>_W7WRk#BScABo|1*HN<>l)NOx_l6OVud+{7S5BYWB0Y5wOdyu6*Wu45=@uOh0MT^N5e3;GB61HuJ~WXYKq+OAEIBil^0&Zh3M>4m+0s5@`#wy&e`ZOOS~WU+qzJF<72S^VcXc3Ct(wmnmOeqFI$9T-M&Iq<*i5<rx8BVwr2L6o?1P+mPC>V~Ci+RuLF{N5S`rVRK`>eK|=0{2JTSYvIk!3fXpn`ux)ux0=*d@N_>ZCQ9J49z8sF3)M{FGgvyC%)?y75&0)R7zHoz0wmq^J-lU=i6{|F+t}E`J?~^@W>^y;3I+lflm?7|5EqyTV8(K!-v`j{`8?aBdW_yT_-5HN~rMI{frVJMRgOg*Kh%HpPQb+x@MfwE-_xmmZ^hn{Y};WX&AV#xhD%mp0guslB|W&NarnNn_&+40~d_BK>QD#ob2+#rh&4#%2F|26Q|=AA2<b&)0>mNXtK$>#>ncKDRSC^oieb>NzJ#@*b|ZcVbX`z^6fg9J4Pn!%|E(PC0y;*_R7PF1p@fPM23AEN6AJ^&2{1z?HLz<%;$0CFiP6|fE&ZO5)!l(5J~60_bcbhUIFCgH2+H;!4%$8%M{S=fs>ze2sTYDsGX8uc<2=z2NhdR{&~gqRQG-!MD7}%@zH8NAa89OuMf?GjG`Bpp13$o55E&rpLm6h$x_dCMtzo4pziwQsEBZK7?9uci-fZ;dQlmsY!s0L|B?R?2}Kw0JOwWx8mHC2_d*X<$H$iEx@>*ucwu`#Ha)eFkjz>@qM-g9T%zn+84oqr=RxpuFLYORo)(=4QAI7T%vo8a`Pss#_{C&Lj2whv6K(9|7Cq9UPm<PBmN;*+deVHJbMVru3=qL|{U=9E(EOGGrkJ+r5{?QMDE~)-GlXc`8%y8?<iDK$TN4!H<s;RRD&rmP)rpDF5VTptg(~<^_YO9fs$S0R`f}SZZU@QkKZNM9orPJD&3zwUq#Qdrh=0z;oyar6ba`RZ$i~!fm^nGWti7eXtvVlCp5DRQJ}lL-^?4Aysaqf0&;X&WAb)sbMd5!Q1|OPmCGL-%Kyzbx-Nx=_mMb>qc>*$CI!?$@6lVzqm=UwkCtVYK+Ry*d3Id?CT_8_TQnWCDJcw8~BEQ}>JT=_+4JX9LRB6NJe5$w(><rXMpKP{DgtOlVHS-l9YE*V#bwC8-lLv9ddC7fWw&iRL5bmLsw7nt!i3GATj~pEMuZjL)Zs-~OcmK#vmL0ZCjL70V0U{GKxxBCs6{@4Gn^+kur<Y$N%-bQJ_v<kFsTax^=eI%DIx7A3-|9XwY3~e)fbhe(tPv92RqP*{?k|0^7d9n}`=WKcuI@~l%5oOwD5)yDd833%LHW@oc>_Uy=oEl|k0)C#ME@+!;TaCS!d;)Ve*m}(J@<V7b(OrUyDy5w^*ndnAA8>CUJ!VAS0@7OGg<v64Wdt-z*Whfw)6VCtIsvpMNWUSsXdKK`e6~C^JZO(KSzXRR6dL;xo^Mkh9%eQ%g~>9n|kCwn78QUULRRMw0yq<R43_lUw7WuoadX1m*jMqpy?ysl{K$WLH#AULWk8obn(vehNrG)(md(HgMIA!df7$Ne`O~tT8KZ)7n1+P#X~t9I)tFMiT->E{h71#3oc<wPmeFozyd@k=U>Q%uS?k6)P5U9@c>8wQ2brPRY@q3{JR$RmXS_*^&POc0q{&Mg0NsA!D8@M*9G&ZF6n@MXt)uR=Z^nl(>>bIw8FAO7iSogLVp5_WVBZf!LJ7v7%N^zH=EJU?3rlmYqUKV=f3R9hb0$98w56f50Vfz2f2+LgWdbk^nPl4FH5egl7r~pw*S6jMaBK|GI`(hj1J8YbuYo{rjxjprsw0Ku^*F{f{LPFgl7QTp2lSGU$Z~`+eJ!qozYHsRt4}m-OwVFKljMC?;oepN%M^R_g;A4Ooz}qi^<9^UIPdgRTS-<71k@%?<P4|At;BXw^bV+Z`y3|c@VlfG9TC&Cq(&k|GNZiEZ~31C)_u4p#M`#3xb&+pns76Q~e45n|BC8>KVj8t)m?WWrTK#)*>s+q#L~MDR_nJdSKKnGIsXGUz$PLFrv6wU%?O{<N&<gr~>+bm|6VTa6k9FAKLCm#H|-V^e*$J9O^ersPHVIl2TvUMZZmZ-axX)PSK82PzXsswt`6Jho<kT7x>skdJ}PVUvb`^INE7Ve|`DD!#{8`LyNOU;p=`()(s2Kw{&OQy2~6u!}E0z#f;oF9G?c0P;~I8z0IwateG`PYL3lx@X;VHtNVrXzx)TlXMn;CN-pqbeetg1{4$Xc$mCD`0BL?WG$ZE^9PHDWd>oOKoV;TTz3mmWgEAfKRX|PJ1}c7O&dz+Sxu=PWSpyLLc^YfR<wwM@kj|NH0~OU>@rfqupRn+p?KO^M;pbfoAMq#M_<9EPKO`v0e*-P8r<S5}L=TDguZ!fQ_ug~5Z`vd)@Js*{O6KkN|EnFABmXZZ`40%K*ja6iE-b5ic&8hS=Z9-gZT~kwDCoE!AS=~X=P0WxdUze5P)>Vg6}&2Yh1;tXvUz9WZu^8E+M(O3<7v{#kFP+O^SrSfm6CQ`D~oId+c=5E8ThYF6L*F6>v>$!^RkO}HUJrA*bItJ{QS|5?n@V-L^204>>ipn0=&=t*u{=MXP6tsl{Gh~A5(H>e>_X6&r_OaNcgdAf1I5AAl+j90FdWfC(unPhhfPXsN5sG-B`Xz$O+yCB~?4C8&R$>UnR(aFS67LRnyKaO*<IBkOuf5QtqMR1Pfpa@Bt9tj$r|Vh5v>ADf+}&9bHL(HN~H86BENh@Ie761k6ZmY38ov`qcL#?WZMhUAFCD>`U_iu6+l8eU-xa?Qf&h67rvPUIoN$pAcU=0ZEN?_;5P`;pQ6UB4_$z5d8)W2R7E7S9SY+%`w_DKs6~SFGK1DfF!g5ux>xBd}#STbqTzKTfYq>{hg&l7pvqE=gge#)#=tMX{3QpKCrUVdb)xCYbPY`2KlIh2K=>ObQ)6?T>_-UFeN|RUHVXS-Zwmz^~HxKX46Gl4GU|%hy(!M3(Gj~e`rS}XIsmEo<<QaWbfs%k&Lury*)DZ!s4b^fZy5jiBFt@GY~5|Vod(yFf8juRr1*%B3k-Bc`D|igR^U4-B#?=l>xkNYPSD<nK^I~&9k*inRG#O!N`EJLx%|dH@iZY(|+DEA==DsGc&B2Mf~?|Jm62>F5Go+pF6?d$Kj`z_n}F)JFiR5Ei-Wk+eUJHtl$*TUwv0{@t}XmQu!qRTRvgM&1=Bn+L;Y6cgMskKvX2;PfZUh2uS{QaxCKaaq_Y1FbUo{MehJU-R$B&&l0x{_vxVlAHzhW&}u>H9z^M+`F7IOF;6aqm~5>g|BszKa{mD56<~P~kzJ&hj;!>HjAj^Dlw6`Fg64(K5_CeM%LDz#7Gdq_1|r1d?UAt=<hSA~y>RBS;{FQZ)Pl~5Oj-!SzYimW&Bbm^a-CU3@JA78HzduQ=x`1F0RLpNM?45gFE>_Kn6H8V2X;>0#w%D65K%L$g+zSr`z}u`fG^-iZ+$6mW`TUk0x!tdCj$N-*!a6<W^!>sH1`8pd@zvytC)6y?7x^;>qd6YE~q8d6TuUHm~OfaBlYxRR5O#-QOO>eo>C0Rn7{t5;U{Z`$T~bK;$L-gTEL%}0`k7;<K-RvI%ybI3{%R-vi<i#7*^#&&;QW&eC_)mThZRm>Xw~3${S!?p1NM-%(p?fomtH4Y4C|~g@`{Ux&VdXfI$!={`(fP{tW+{HLw;LKc6R+-5^<g?S!NaA2|zrXyu;Rm=`G(WX~`v9Y)1>IsNB0S)V5bShD`>EIruP9YrJ;4X7s9^rXyV*Lz!YK36@}fS?bmO{xYVF-Z9`rS65Kuu-tmXEA9rAn8o_qU_`?(aHYZu8EEW-ZM~;wEIr}L*4y#6nyRko_l`$+OvH_-onaFn%@q|qMYQ|&D%CG4jjD9G8OqB)64+;5vZ_wHnB8|{3jd1M#go~cHeY9bqSh%BrR>x9V>g?z#vBhR;e-dTj(G9>+c$5%~lG)pT-{r+YTcRg0hoM&cC}v1v8@;5cT}12*&xg?y2SbGK$_d9Dl$>Hypo@!oz|Ivg*(C7}-;3dTUYX<|<{&1dyCLa0nVfDYC2VlO5Puc`L8r;F9qgnI(@9+RrSR8Ac@F(>A8tFGl>wY0bv+Tqi6Wghj(i55RduLKcFO^81qQ6Z}iddtGrhHkY1yp+_>~mS-ZZ!~Yz|&-e7*i0shJfWm>o?*#;?>v2rp35ZKhqFS$#O5i_?Lk}<;lIuBd+|sv1+gQ2BHg?Vi6-~W7BD=I_N5+4iCm}rk9K{MQ_N2RsN_s)baSS+m!oT|#fpp;~lJKik=%0*%nbDD6EC5l#Bl^@0KKK2I6`U6|WHYPD>d0LX*-4knRDTNRe+CV~Nli9S#gi=z(q46%R3rW^KY!1{hP~>AL~S1rvje0m2Lu-f#*ZEUmtN%CS@dJmdtWC)5tiZiL97;0z@%)i(UU9G0~_fxKXGwk#7K{ylS?k;a1t!dtboWw+ZKU*{zt^8<s(ZRRmgyh<}{_=U!yk&6Y={&5CP|$G@mQR2wjjru~e>`s`aS@f$I2Bb3JuJ9|*Ks1}RnBD+GC!yrMeECGmM&j%V)r1#k*Q2loLsFslLn<J%TwURb`$dy`({z~^F^yQ>Q^^-M(Zu9ek%83rdSa<Rvj3rW>X$}0isp@UZoNHGPwChFEIV_m<nW8^9sFSm@WL$?S{f7{IQ%iru<IeyhlHKx2Hy$!_BeH}%=4kG(b_Qs?^n)IbF&!J>;b{_lfKRRKeHYd$9tQL}ga{a>eIAqny+A}lDF47%JuBJhC_=N~y8*sg=`#cDL>4$EC2`%?so$RI!_Lg_dj6*B?$idI9F@QhF|3e#Tx7%8!68(VbaFce9ly<J@7DO})(wQGdQRx5>4M1>lo8$r_A*3uw0WqH}`-sO0z@y}TbEO}Xp6x7uB4;f<{~E`Ecu@GCpj3}dr&)6O4`MzDk%OhD2@T{K9=qaXPr4H&6}J#X0R4kJKPEd$7?Ik*f1ft6PuwE19*eY@H0KvQ{HLb(rfR!}j~E1yTDK)T)Wxw!k~cAnlaA<JBm2-L*f6jr`;UzD3Y;%%&&GrD1Q7X^@2`t?SZ~tpP;-!@(Cxtb8U@N{+7yvkd=F;aT%*sw_zM!F>f$2ubr%=Ok6CC0L<IbyMuNhkSA1k;ki(AwL7UX9_|VC(`Gl<?|LVjHz4z1u3;g#P0epL3adk5qWca$CQ6>tFa_r#j7|EVj-pVEox>nL%wy{dvGtv^v)FtL?;D61{?vlwBmt92t?igr&vZNzM{GlHEJ|5yfN~`WqEFbGGvP#_dlhs<#anE~Su?%9;2Kdp$9+Lw{>OI3kKP(?b<O6bpljJNx)<w%sKIq^ss{!AEXfO~cjYT^A*8=Pn@UR<Ik~Tse4Z`NRLAVCe9s2oGKQt^@6Gq0NR{})=a?F|O$1X|1$xkg)wcI!4<`Xk$myyv^*U7vHy^432C1-O}bz6lE_k3vk;N>%<;gFn*1O%bnz=@kiI_KR#P>)s8R|bR;Vira*1v%tyXLdr8Zb(!O$O>i}N&bKUEY^?8N<OGl;V7fMEW#}YzK$c)jxy3n(DS1ZU{~vLMMU}L#KoWBJbztJcIT%JTFC!xK;;B~(t4(f@&dAu^jE}HEpqfvI!vez9sHJ;hx|W_%aF7Xjl-1eu4u&{`g0tcoWCRb5dP??53TDz+cD$;Ut#4auINB&I!N;s9Bw~MR{jC|9lyBb;GHK_rx9^0C`0^*F-618Ut#|mTZaB5%au7J>E1~%Q$UV`t(E64<d*--AbeSNZMgaS9#JKvD0=vZHfAfLSYM%R8)+FmLo)x<x`B>NM*IOpk;OSsd2n$)YNTJ4-EjKf#^G<Lk&~!AuAN^e7o;$!yEDK9P=Jj7y6hr*M!=s*UnMz;Sn=?{$V8N;)Zm>OS)EWJm+Ed_Gaw@Q9}w@rux~E^@9Qj{^SMpd6%iHy(U$=^^6;e>hCV6#MFjty1pf;Ta=_=vDMSfmmS=a(>|G-qB1^gO6LjV&k)ZODgH!kNTF{CXHiCAYQD3E1c=NgH_|$S=m95i_LUNkE>xU4+bUf7T*A;i#C8z|ToW*S~w;NWJ-GXrfw5vqgfYvY5>Y9^#Xl7oe)nEjSx9sGO63T8sGFgA7op{J|LWk#Ud?@6KUs3SzNN3I<{HY&4ic4>5!A?rEshe$w6a^c5-$dJ5g@l0S<ScRD<{ct(otlN6(otedvl$a>!zH|LkYnb5jANgm6`RgdNV!Y)$jAj9)23X|L~?0XM0rWB3JHjaP9`1TA_TccF5wa4HH^xT8wC>$@dpI8ynF=b&?`<^*}c3Gxp7gpKn~TTk|Qtg=EOeT!6D|Q<NwqS+?8yl5ZpR*TTcb!kTp8(94LS^vbsdb|4k!ziTMgTvrDcB5ceW-=&lNK45HV?hA-}h#aBm0hzHUr0zxE*OnqNlfl+p8yuS3QMeIP<!+&V`FZOgzuV@@swgY7U3%?4rOgbB5C?ZA4$*y=r=Sjt7LIu}c_ke;GklcFio5&Jn-wcLg;qM+egzGw5-X_>IQNf;oj_EZNDD&>-^0twF>=cx}f@WB`4M$_)?%DXlxgVnH8PHkY&fT(bQab9Ug)=;`Avn{9mOsW(yh-b+<czA0Mmj>xoV=Y!4th8sfBstclEwxEzu^YVD#`joSc(}TH`=AuJ8N{Z>k%dQ|MbI>vYVH4@*3N#khRaGo!fhTWXW4#3<U=cZYQ(&X|i}imav*G($m`s+#K09)+m!RN-VM?U?Ufl0hjP?O2<%9Uy$zExV%jc-3!mti*=8nU}Urdg1dt8vF1d~L1E-Vi6&`}g!w&ovQUyOzwqJ6{M7N^HApYP-H8Ryh775Zy-RXa%{2b~2tlx3RDNh>k*jPn+Omt&@QDXeIpV*{dpnIk>4$gmph62y5S%ExI)4rS)eDeQ1C!%FBe(!NXL6Sy>6G3zGBzjMiwgS7bp!LnLnL=%h1|KfVP>8mS*B;8rmGp3MQc<;js_t4r-$-@Kji#{nKSp|-}_N=_M{I;oa79V$}UdL!$baGq%}t_LCMKM@*_ntx+5Di?_l57T=#X`bH{UDvL5?IHNSLQ4@wem=ojiS`EAku=UL*aVtJTsIo(zq=ZB_xM0x@uSeZX`2*^cV4gvgcL_<;2eg;2|;-p0c@xR(wA;+M?vTqIFUDbZubUsW@5<y{p?FKIP_2ZPHXk*mf{G0XVo2}*hhWDyy!jt^-EI!`UwE}{wTQI$R09qQ#2h@iA2d6_6b^W|?L=FhWXKEfUs2TVZ)l#R;Y{>u3HAZ}K7Wt2wJ>6ZwyklmO!{j21qHW*GnD+7=JNbxzc5=K<%X_!J$~^H(VFxk>vgWyIqCeK1_jTuVCy`uUacuL;-lSF*CI>Odb%>jj?W#R;|J9G91iAU)ETNuWK>!~L9gg5bf|B?<`H+Q|8L|)F@bExh!*%WDiSa|*dtJ46@}`h_uIz&-6-<s-P!BAef|HACeQbCk(edP9OhCuSrVorjGG9-Jrp?>=d9wb)l+J#C8Y747kf;SCwI7qU;?ld41BM*~hoG7s#(Atb1}R0^&Nz$9yCHa3(l2zqt}VpX_f^|%)$!a9^vK#izY&lEr6-PF+4l0PF3$8`GLS+)B)m+jF&8brbi&JuW#((-Kfna|bK>NH1)`dnqDQu_n`@^O(=HukG8x5btR9sY$+<8dInn0e?@UgzNGUHi*VqSk0l{+}7544G&HqR?GQ87$AFx$DsflYTvBeo;epktB*Tl)LP`8b2!TgJYg^uBn>%1oGKhXb>Sfmfr%Rfs&itwO6VT*u2u*Ti6<f-Pqg5hd=@9LI>QxeiFOm9daR{|PY7)w2*fU~Pcln-^sw6Ei`MC$QVJ9u+s&mn)@!mTxOz!3U>nf3ZKt{A7($kn=++e}E2>c|<)+I^F3!##I=&t>}{CLYIS<al6GUh@d5E<V6;5SC~~?>=>cA119MS7rNgM7D3`_oC`!D+7w6Kj~39CkMCL<m`4zIh@?CQ1b{+$)#ALHNi}3l~wjjp@*wp0Xa0SgKgwP0K+X#dljzBRzwmiv;iLRh>o4ys$aaJTiDRklFJk+_2-D{{hpb#XJ%#BnCp7_kyi*q3Y{=r#KT<F66(w<b8_;LkFZZJ|6%2<@V30U7k}wRVabI6ABca_upL#@{lZ>^3>Nyc?2|O$B|{=|{3j?X1*AJ3K{vO0TXWo&&05~;@Dde<x8j$QYu^kE6hb4cBzI$4In{{luH^hW2qQT^c0Jb>>r>nJspT&R#p|n-idUFkp(`jqoyQ<<MU9B)zG(S0!A!iaYBq9-O4T{cs?NyyJG_*j(VLAWfd7$&(ec9|3u&+adRK9wz8>3w>V|H2vH@KsS6z`66|(XZhUZct{zW@Hrf3wBR@~gOlL!0<(rOv6<12JLGw~^Qaw>!b&?(B1#YygU**3+0R3iL-E2%1ag!Q1b9aZj<%U4-Id&D2A9)+{6TgZ@u0PJ>pX?g&8dUFw`px_mTRAkwW9R6KnrIyI%<DQwD)zLWbzlWr$l8#EU_&l1NSpfbc{{caRs1*DQ{5eZP9}-yJv~hZQ>(^oQW5;`YVljzl1L`^GvFYJE{MrK>rybJ(-?ok9<Y{v8?QnbLk74WyPQ2}TY`QK^OyBz9Rz`E|=0q14WR#yeA<^09^0&z)LSStGJ`wp%_xYY~kdR^0uM)~r(hQ>ls>2I6$u_jK?nbsq>A!wA*fF5kOIb}Rqdna*HYWXV-N|-XKZFz__rFy=yoyUOj!9bth`413uSL|I!oYtQSz16nLJt&O<gVbYHP+4=6LO;H6HNp7d2)jCxfkqA(0JN{0y|l72*Ia_KU6664<uz|5xSat=oKLT5Fu0ixhz^r5k+)y9<aY<;!H1J0t6koBs(S!;$I?{T?nT7r#HEn4*C-$h@2V4<aq=<B8QM3L}go6Zf8gT&+{bdn(lbd_VrrktMC$K+93~ZkCd2h6-^hnr%OHi7G}vWy(!th_9xd{^#d?X_YKd@k!8mvSYo|A&*^SzWclcMa;*e8CD(9|H^_}QNZr$@47&X~t3FMV1(4fKZ8t1Gwz4__VZ+T~z5Pcup@z)v>>0j}qc=y!rcVq<IaxjesVQo1Uf0J5=fZ#8Z7lWuqRG()S<THI#grQAFCoo5a%|H;u9*V<95_UKCibD7m$S0I^huBOe=F)<u$|Tv?3`Vq<;ayO<$z+-$X?>TC--cuEF3s^6M4@pN98va>uuGJ_<x)nEK2KXA=UeYc7B62<j@fOsPf&ug}1TF;LiNeAO{xsAYb4QrT{twa5Uv#AT#hE-$Ea@eEh0cc$HtfgE4QBJ<YT2<rU7a0p(29C!TcZvA4*D&$Q`95SZwknE@}khX*ESz3FE;BWZfCS}sfGX|w&siFuGW+*Qfd4J2F0wR?dN6=yXhCLL}Gvg|etONbGU;V05oP<)Y5)xAQ9OtNGYmayLbXC)}TpR7LNH-D_UT7F3h`o|+2gk+G=V6mI@BFdrW5nX3Bw^?n`!9x7o0Zfnt_>cG(NS_$1=;WXZ01LZhwO>;7i0&)I(R`fX;d9UTP;pd)qJo9_-}&z(`7fdT99GX}bQI)&Mo&kQH`AKW{lJ$2X{ZBn!#j{$a3_~PL;0t*3tI+qaW3A#YqQ?|9q<mo2l&8zU1hXqNi}I6n^=HxLU~~4PS@YAvWv~25DM@k*+VA_<JbAMMaD0F#rv9{92G?T!7T6s<a#2gAiFSUVUWT!k;5P$EEGaHB)&eeO)nywD&%R`-}LpN?s+WQT2aZdoek=Q`8|zF1|bn?K8eB}N@`yIX<S-$K^u$lY+!BbtH1VB%b&Vr=ZhR|Xu8Wje#tAWy7?WS=ypTb!IZ_7NT>W7tsfK&g5oAw-6Hx2O3%Q5pVSlnMgCX30&;2RGNm3-*MiDJC-0_695*0w@{ob66Wg&5{!0wL!*Fs|-nN;mWd4>|rtVoe1qVMexna1OUi{c5vIi85^7*gJbZluZqM0RU0hSl0m;d0e0IPvNwAcRu-HQm5n>XCN$yS{JX;yW^$V<V$(ErCaW}j^2aa%#br<U)r?E^8Ptj1ef_?PhF!oHC@y?i6HypXq$KGi)F3-EaC;_X>DlkQx0-p0+F+1cfpoQr)^woNbXnYO%6d+))aowTYEB&&STD!1!eg#9w5?D_?mh>L{uW_=MbK8#8#q{*MONdppRe)yl&fb?^Zv`s>?e(r^Lo$RBDPcK^-BRCqru;bxPt}`MFO5MrTzQ-08xr;ka{BKY_KlQ&S4)%tDT<KZ#Nl)D36OZtwXd!p(jAMVCM*lpIpPx8(k@*fD@CQm8ng@DbH2)$#>A#({{SZgc+g$nAMH2b&|2}L@9JD{WGzW~D9!CZE;7=g_a2eoV#&3UXlD!GiLJ0_(#9s)9j`$;IkYn3xG{hhN7ic_)%WqEpzn<RvtIaIg8vfz?-nn<CduF=Z9qhJ^iOM-A5J8}va|VIPIY~k}Ac6stobB$OJMSO*?mAE3S&PN8F$U>8b*lD0r)qEiPFizy=(##{o-I!x|7Rz8rLeL%Jq%*Igc3hJxHL6{{IfbI-1XA*CH1cYEmQM`<S?W-PHG-%H1YAKLJyIfdiZ>r_<EYU-m)X5l>L%jm$)91-W1GO|1LGqD$i2Nvy2w_=QOQ8^axuCT{9xb%M-u&_9&pZ2T^K;@9W{-mTSeYJPa$F>^hqi^%I(#g>lf~65YROuJaabBIF|K8ck?tq%3}%KqKNkj}ZBXz&ZX(-SR?W-~AM8`~Y$Y9p+3cUfB^%l*_mldf*=e@8?yA6zjk05G0A@@@q&So3q>{^3{>^V<*1mmE$`zmO*48q=^6M&*!H`r33%ORz<-DTI1sX&`I6SbotIia+n?kA&q8Sg|x67ke`=ApXe$!ez9tu5&s(0zB&rZx%rnB8;=AZ0#cMG)OVV5nH(-fRg2TePLeeTzqc|)Rk%uLQ(yWKWQ?!i1--<lPKd$&<fmq+TQKdq#b8o^iyt@V`Y8}|^-aNq*MLyLn%CGoDYhi&A^)epG~(J1>}t5aIkz6w;1M7C@ZxpUNE1~c&)gO!5dT>JY6$#SQ^DRzn_e$W0Q8Ove=a(u$O&t60wxbKmZSVkZJz)|H-}DSMZ^g(d}V27KV{nY$-#dSZ`*FkHVMm*asB5Y&Z|yg%rvkt%U|)!Hq-h$R^Sk3sFg_z@{+hP#iP@S89p8XKJWR}OLIcOvu~0AYcXQ$T=N4ypXLnpxC;9eSZK>DLkVa^XbbN|G|kniPu;|qPW=8P&|9(?hJJ_`M-UIBGealL<hHQo7A((<F585gG!BevC0oWX_3+;uc^Sg=KQ{dzC}aDs4g*U8-IspmzUF_|34fvv8UJtH<lVlv5|&=(jaTy~5W~wnK6I@p5~Jo#aT0|I@E9ct^icNl?~R1+x3d(MsIflzPzfCerPT<HDq}kX|JTCuyG3i6PE=H9KvM}y{`Huq7LudV%_;|$>=J~^^32$ASbZ3fqlRv|N#P&w`k_J@@)PP*E4rW6e{7|W{L-VKgy~J;Z8H70!S9!B!gZHq#V!DpUGXZ5e(7T;&0R>*B|;;Vn;r%8T9_PL_b7mWI0;<vudH=gG4y?h5iWxLZUL%5H6U%0BAgg?3LGDhY~3N~XLLtC;Z{I#wlV##=4UN!>8mZ<wB$u>oJ2yf>?pgW$~(tfvyWo^QQzrSVirJD++Ugb?KJa0m-#RK<oizeuI~NZN?dHs<!1Q$u^+BCY@cW_fx3*ijP!sFa_Bjo*PrM0z&Y3mw?)fk-c%0KNDe1bN_xn7qu}Y^>TLbrl2laSp4xSU$9@!O72e2cN^_PoqyD0zl>_AH@n+uCN*WG4B2pJjXw3YdGZQ0=bX6*2)4ptU$S&CP62iGYa3Fv`vyNrpPauZ_pLiej#V0}j=i*;A_@p>XWADp$e#|nIo*vtcYaUtCCKJG+p0}-_n!3U55<CU$H6}hkiU+akmWiH!i{gv;$I2rGfd$}mJ*wE88}4QduNTJYV!|!PW<Sl+S^D|f^y@<x9m_N$Z}uFhzY!C)ByHIFBzrYYgQ!@4ygb66UeQ5VeRJS`1h8x;KDMbT4jC1Dr<BkjO{K?2WzYV0nbCIhhU*>MCw8h&HLD%IsrqgYo$vOXwXn1qkzVF>0KjEZJ~7c4EP^~JZp4+mpa0s;kALVy|L^tu@8_vEC4bQ+X(kPIcAS1)7)SjD{@itpHRE_>noIJ(P}QQO?pTi~%)B2F|4ep(+G_!r7l|2>_!aWcHC{k7d|h(U`nRHQ4n08HYjZp%7Cnae$7WFv{jlng0RI<fd3owT7gf>*>eHwPXsVa=A*1_oEh=x`I#RHW?Rb?y{#^cFc1i`$zM-j>I3Z6Y|I?KI$i=UQW&0j}EvoEi3~LU-rkzKJ^E8KIyj+<=JiKcV*h4%xb%Tis>Ixv84Zj>&@hD7Mn!8?kIbqt3$lo`j90vHUpL$EjS>dZ)$F^5S_{}~RHxHr$qRMpB+6$olE!+DV9rZsp!S5pXwZP|g?0nUFy=cD7lE^JM>}wi(q4p%o{{^#V=*P<q8>4K2t6FR|pxh6rPIKl~OwC%kbcp$jv>qwzgq``n&ghW;YY`R5Z!fK%5dAVgE#UG$^3SG&kC5IYB009^<O8Pxq|r=DF9B9w&lwK`3gjrPKS~?$KZ=E7;QJN3cz$wt-6c+#2A5{|$8qgV$$ihRhgidBV8bt2bKx0{ts+g$0-1=g<FE_zQ#{Gbe^B#tQp0tAa#aAOwi1>%!Q2<dx7hs48A(La<$Euy{rxO;S*G}ZSB*@`ehukK|804C_%Ntkni|<fVe*I<rUx$fT%S95Qh~dwhjp}4-%e|BV%@<9*Z^7BbqNY{l1b4s{BUqvpv_$;zZ8+ZIdFbxM}9j`f9fZ(u)m=w9JwEMX0a<9VNyyt^azNaL}Zr>=9ho}|K3-_Nd7lv|4LL|%K_fd{A?Gy7@H+;>Ss;oX<ap<0RCk47hq4;O6r?rH>00Z4&+c4r>Q-RCM^8qm~b4?t~+?!J_(A{^|1>ZmZp|!!CrB)mN0DC$G~v_nU-z*?8NYd<T>&`fNNoTBs)1)oE7c{<^Sm*WuuOf=8|>AfgB~yG5m>-A{_!t3pU}<4}YQfPpCQk&s_lkXO@9KV=5qobyOmku$w?4)dPN)Lel!Obv3HILkg;eW>n9^#$m+&4l}u+yG853Nm}>59^q6IKlLJCPvZ|Kfrpdec2Io4G<KK^hInmeXx=8AQw-L_va6*D@T_WxM4OL8;`4Qyl0&h0Q}uG)$ba;coq}oGIYw8CadnT5>`2d0KJvp2@*((mJ8^mFsi(9hp9skZw2Q^R{@5$*v0j2h4@$QFEU797k;mjr#6zhY{(gR%Po6|}VI`(pw~uXjl!$+<e>tK1&s-i|qjck^E7Kbe0rkIy6xhEzUd4(-V&wmvG`<A>ME%Xu{JVJB!2=(}Yv%F~UVk~KFU-(D%JTo7|6uX)2#R*e@RR>)GX43BocY8rK^3MWh_v=NAU+`ngo&bUbk8kf`WQyMsjYyr7*>96r>-il&)w)o+UnO0ki3$Ev|%@0;%Zj^$5{?9`0CK{z8$0b)k*f(XE!|J)mdIGVIp~)i6QLYZ3i!58Jgh#f|SyXlZN~;iN?@W#kNb*UzzySigLo~|2og3BG6UNq32?O6sqxYMqNYFIWzBbFZ!jQc-M%$uZ0_N6)-B|zr#Ap&eD{B`sBzUYQ%IG^OjanjO5=*8R(cdB(sX2(v+4%vh9{)|AN?(N{LUg>yzvTWOR$luE406HbRFnFiHjWpNABL{~h9l@ug;j^v6&o_xy@1R(MW`#Dy&Suge@a(@I&W6hP)DQvk0V>%YQS06rJ(BL36AHsjh7qCF%pdqr4({Gk?-?zni=7MRj+xW&f-IT@y;)cbzPW>{6uTK;vGxvlt60{Xk|jForbLs=i*3rkNor%7%8H1&V47O2C&6S*q~8d-hb`fAsw;3TjP0;(;S6g6(gDM*eFPl=zO(lCXVl$isPe#W@(;;qh%pwyn`^>2?{|8tc`#d&B1IXL&F74IxgfUsQU&EUVs1?%Ut#MiU<Zz#UI9^{!rr=T9yGBq;<70GFyr)gTM5|CCvGb7SHnvpS9gR*|sFeUvJ`3F=Kuk9qRNBkFNghxRQP+xm_@;z&t=VbHWgGTuk3)6$^j!|-iVe7x*5YzpmO}JnkM(izv<2XS%d1srm-2dXv?rtlz{z;Mm6>~Q)2!3M0HvZVpf5jr#NPB@KVZnlth}cn^0tpt>U~y&y1hy8Ey<RX^W7vAiZ6^=V{mW_UV~=EJ_hYJqpsbSAe5geLZ{D^@oSA6*Y5II)rfBEw(BwE0tc2LvEFTzYosLOG&7^)|R%9Oi@hoekBj~J-&OO-C_xkMEp;y$;XwUMxtBsit&B*<UA3ye8JNo;1_CquFp%Uum^o@l4p-RH_AKTHpX8a^S(aoEyAw?$zjz$-G2q6@LR#;i4jxv-m{ms0Q`X6XOY`hjG{juB>kc=Gl7x-<%&dW}W9tKtWLDl*89Ba2AIsFfv<VIYbC(<MX32mfI>vjR%xp?HVfqyK{@DD@U4VNfx8d#j+t-C}gc{9o`XMaHbKaJ3)pXBHZHUj^MeCz_khkliG;JXGX-)cDgiKoyZ9ROV^L=9J!kbKq7-*pM`m1dMAYLOg}QO`GLP@C>*{?DiJ`--Q(KJ~|G8cT$_k4-_*Qj3;S+HId`c~$`6y)-$p?^j~+X={7sKyFxnY^!;jNHg$VC#ktvwqDW7Na$EBB;U02OMVF|!f8TDJ#WSFw@04Gs{gL;|I$x?K23b-#vhK{zXA3j^EXK9b}wT(h-!P(%Bwr@h}*24^>)dMBHNCr_B?{q3_Xk6f*JXTAW(=VjxB<pGS<<9pce6u{Ilx;lHoJ`ma&@yCsyyb^W^WBx!sIzEv($~DtA1>Z6_&O?|7tJ9$9u`NIUvu#V*<LDVAq>$?;dkS;4AZco5fpX#bhGZY!Sqn(rW{CKW`c|IZx(tuiev@r%C`RcEqkAS}Sl^^gqNph9YRx<*2~>5&`-WSo!=F!NDZRu0KJStF9nLnCy1;`^hY`P4xMP6C93s^3-o_s9N&kP^Fi*DqO|9z71q>3V2t1T_xHXTw2rXW%<{tl25vgy5Hpc{8$lm(AB-<Sj>DQ8lWi`I?Llpr{fO-xekSb>5YHUr(vyk&Wa8K4Pym0@r0PB5f;WsHQ-&s9CWF2+I0T5K&jCEYyFlKk$m0F*V6PN9FC5p~fVj8^HhkCjcS9<OmGT<f1r7;seJK)yHO-j#ca4FBh5SroFv9wd0m<JH~+SfHZ)#S7rrkF6o4H0PBy4+VRTb#uwR%!F9K^Fv}<7gR|5hmzlS9vZbgNEb}wu3j<n;a?h23b&q`P=l|}ejYoblU=LMZb_Gu&$w5*BM*L%2t<R43>9$T@4NB><AfhBYu#K75$L@FC#Jg7XOBdKa2v+-+fn;n_@b~pO!J1<%XC7F$k8apWlxAsa=s2v!PM@C`Lj0G43ar2O)py;b2Fr{5gDUxEd74sp%2Xls7|nTB(}*hG5IVxE(spvj$6D~_#PiUk)+X#eFpI}pv|6xU6|6Oa$EJE%Sq-Z}xbR+j2|_{G*GEB0{?y_gl7RnW3*fmR|IEl=p#HAT2@wy#KP$H3i2g+>sA(^ae`1#}fc@{<k?XRjf+`u&mLr;zn7WxZZ@I*aQ{*S58To0|AzgQf7AA*MmRDH(oOLiYKKQ<gm`uNIf&N6WI9L1b?Bw7QGhaad=UgD;rk5i>{+~)ve#~qaxa5!ei}fdYhqShrGXwt|2NkU-d;4*wyb)8@lB&BSH;K2@nf`w#4xIc@32t}<>kbl$+Mt1P<v~ckI61QCm*80d@D#{D!m#B6`l4FUN*PiUW2)zWKg$_`xR8J7#4l?ES32~`Na}~$Zq>l>*m^ewbD#Et>~(SC?$Gu6z`^N(qs)EokqZ5rZ98hmX+nqfZ^X$O>68@V%-o^MaR^&jkD7Z)BE~2*q;Y{wJuUrpX^v_lHYTY$dqjm<y4z|kSsrRZB)Uh|41kRQwvL#ma|w^|PmQ&iG1OngKg}N@qq@ldVii2XD_@)wp6$3#isP-#X~ZYi|BtimhL0#1A|KlgpOJ|2Q=^KZ?-6MYKu~I4Qs606eB$$*k<FN^@%0ru|G+Cb&ms9Jno;>tNYY#|y|0lQ&I4U0#<`15q=jnUxI8n;85uB>JMj_qr2w-@H|@fs5HWYWP1Ii&|Kg3=k=!)jDtOu^Sxd?Ff{As8C{cg$#G7#hzpkIAJD}5)nv4GfkKj#VqPJvbHa#)!g6|7<L7R?GANHKUrF7Lx?L8#E^g3@M7mu77aIVSD9L`fDO?eVlq86V7B;a3*tQ7&w1^8#v$p;<S@k*}_T$~^t@bf)5R5eJ9c#aSLTMCmS71y%0G%HXKKiP0o<HYJ5KQlp1R(J$RHF>*eE1~_+OMN<xQBCY6>hl(myZrbN9`~k8hR+%6u;}@p=bwQ3b#@EMLY?vt@;|Wjszb0gGu$T&Kg~%*@_2-T9=SYreC$RZ8^9!CU~i6Ye`+TxDcwOpMuwYS$+lOzNe7|44F~zMZM(!oUZVO{k_{A>BD#GPJDU*s2lcm|RJWt@L%L|7UXfjws6l<py3?eRoqrlR{efmud%ZGsU-nW%MKesi>>@`3ZVi%We^Yipmi>*imRo-=|KKy$ANi-rZ0~w8#YtGT?-Bw_)WdSa=#%_3A7~J$fSsQRvy&s0qygxTq&PcKl;Hol$YQf&{ZVrf`J{jDrHROckY>@w*N*<Qj2+|@Z@EElhnIl=9fE>eR`h}eC+@3WAOs+jKhD$VTlNJTIRcO_x{X@kIQ)-Fhd5`ISB?*4ORUC$Puz;g%VfzX+_v)?;F60I@4)GL_?iCS@sg_kw-s-5%k}yYL?Fz$8eyxJQ*;6kdbmeT^+Pmp=jLybz$_&tZvGDZ7w_fJCrw+&EWDq9Lpmw#+qLNfHy>&F*eBj`3d>ZCl-C8)xxLKm9#^KCVR<{PN7?<-O>*d~wLVi{^Ze0Izwa=*%^Wchv1coj<R27K-mT0a|KsC0AUV%a!_V858S?*)YC$wkGkP=s#|0aC@-9ve)3vEnP@Lg43gg_B+(X@WSM_}ABpP`Wr~gw5Q~%XTOb0Hx!X}B7gFhhuAQ!EZ;L_l-L%ijY7Cnkpx9s+qwB2s2K4i$>&r`Q0-<nTKSMW^#dDATc{+AE_K)3C2I)C8iUx3DujgJE4Rt9QDHw*UB^YzL1jnD_OAc?$fhd=h>Z|kAgn>MTH`@BtnM|`q8-Q1c3AVDoSU7cQ-d_^kOZlrxN>hH=74PUU<2y!<7Tfx6pqd?RGo9sDKK{HOHMn_&DP5%X?&7^Ucq-IEVyB$+r<qYR}{q@GoyK4ADGy1U`zOVaFmd1CZy5S%Ga<)15u^Ic=js5F&o=IDT9&2I11C(P#KB~ZF*0g0GDf{XC;UcYTr*xnISA_}iFPr>%#!5Gd>y#l$JZ*V)?0r4PU2uOnO?>J_?@Hb^2d@;-kPAkTbg{7h-1$#td{FV~JMb@tf21o8QEqy4(=E<Uf>S73i<7^dWgnU(x(lfArI&0hO#m{XYAnr=E*Tyc_*V-xE3V->f3RDDKhN{VE&FIMr2z{#jB9R>Jfx7*C-D$0KDF^we7&Njl`|SgzmJadHbU})jQPF>su)8ke(k3pE1{zZvZ4U*i>8$wBnq@RIS80X_;YF$^$YQzo#I=CPZ5fZm=fy`(sZ6T?~}egNxXLA*o+8c1@Q21_2^y2``bm9On(}Fl$+NZj?0A!$+K@7apl#b`TdEX!lTVLLN|JS<a#W5`b(C2RB@Rj;|4Gn<ec-AmOG0hnZc-HT=-Ld8UcovCkOuDa`N}1%6AR=ArDp5U#jf=^_g8Fyt0FUf;#;IgzgH~K|D1qre@?v<R9e!;tbt_<)`s9g&7OAnxw~H-d94Oy0H&kY^4BMx3pqgJ_T3<`6Ig}s28H=|0K8El#ZLfV-iMU0K(0=kyb)^u`&&^`KcSFc`H&0ApPpQV|SB`s-=~n)GGcZF)LYe%gRaZ@9j9(rTnJiMcTZtcv}nOt8;>Fj}XY2G`H=11V4*^<R$TuUzVBVnMR-VsNF(?`V0Pr_&@Xrw(NY=-#1GZlz__x%lnf6qMAmkj~v)~?G4*0wp&DcyJQjk`j2)3tZIsEl6Gc4uv-tp1`TfB)^)q*1nnwQgMkTK`*vacBrGra=~*EDCnZnAx&d%f)FUQxF79vGfIP`Qh7FC9R>{0^&m-joHWB~FAq6ul8OvE-A(FBFy8$h75%53F7CFd^JZBxrPYi)=oo+h5oKZJ8hoc^<{@t()`DckN3*`$lJi)VX%0a?E*99vO@?~M-gifB7Cke%e8g(5%)cx=3f%lEz$9^1@_q1p|@CmCiC9_{q%_?5REu)pFe$OW<C)ICHLdXLTHUGP2=(^;=qrWft8hP{b%*Z~%#x1VI4cK>UF3GM>vE$$;&0|)<FQ-}KO~H7-JcTgmlf<qXA&LZkzdiS<8u;Us9G6Imq8_|FbZsWIM+q{BX;NStg-`#6Ja$vC5L$?8E(+tH8nMSlkn60tqehp+yOTgYp*hb_(EU-CR69uAc;15bH;sXRiIDS2^UWvU3rgRVy;nz0P7V7bxLz%I7^IU!R=h+zZXq54GyC9eduZTJIrx2Uf{bH0pNs7HEApbH3QLA-`w870I|BVvWVPz=tXNl^<dM4OBxxGd-vhVsgx&nom0Xf+(|e1iPjq?~d)tnnoMAhI-d^v{0a{dJ%pE==Zzoi(v|(29GN>IONjkp-)pkFkx<ByVH=;+y@spyJPR@ZMnnV!Jw`bQp{7nxz7qjdqS+|X5#(Bv9EfPSGT;>ejl<sVPyp_?vUbo$s{SQ^&AD78by%>Ygp<9}QpDe|}fK<DVk!nx^YM>(gtb9!xp_)oi0knx4eZDdYgm6o0|H=EB|8pn)dpF%(q`R=I1v4R^xE|mKyaW6<VIJA_k`+QFs_7Ibh|po<lxWuJrtI!)*fxFAjXB;H8v#b}v-4*a@WWA9hcK4D`1_VuMYpt05fTdt@!5DNtSff1<H=1A-yC|li%3q~3{b7;BqIPord5}e|Mb5>#<8TN7ML^DlN!ADe_!ShJinc%Q9H1gZ_A#W-8nL!4ar&w?Y>*kNNOqpQ8}bA^PU7WFKS6GKt59X+MH<HC)-P#O2z4aT`uBx0UCYoC*HP$Z%KM9bg^x}-gP(T&Arvx!?0}AugKWNy~T;MqV;y$_IhXbVrTXvd0lY|40LPusgu0icYbL_Z+4yQJ~`469YLox^)OwpC|>;&>wlIeV@En+&YG%0c_l1AU77s%WuDVN;ruT?cayg}&XbsI$2nS!gQm$^ag}cPyTv)lQAoEqGq&p$UF|zLry=&+6W1mGYCu*=k8e2noE-X|S6l~=BP}?xP(l1-{TF9woOwT}+zn|nmI1^+*Xo8WwC<4|r!?0`PHqdlr4t)(d)1aSzr=sZT8D(cenV4-LDVBP7XSXpdtW7Lb9rE=<XQIK0#Rp3Edim0_^Ct?0E+&+xf+u67bc9OPeS^EqY$~Jtk3a^QzOe>`I1wbpB}#2wUf;9S%x5b6W|=#Ao!sZ2dMtsiN0&aKGHjl-&RAv)0{%$o<yG_2-mM?X%gXS_&@Yw*OkC-%Gg`8oh}%9X-y-h?~y#Ro-}L|`m?l7`uy8NucV*UoM&`p=5WolsSOD7i-P55Z;o2oFR}=y&)qoE*ZXRqhU(_vf!5ux*)*^Ix$Km$+DJXAJ#YROv+%>V#jbyBL{>tYqc9DwF3pV4?Etf5BZC7MN$CIC|3CH<86nNmr5>4Y&IvX><ot`Rk)<hkz)|sC896-it{LSfV(zP<?GP!*<)((j1K)%4kgvz)%<Zw8t2kJe^8*Je@0)#BVR~rKEh1CbsEm^)D1~ITsG=MMOO;#rKhE342q&Ndz=Nf!p)EHVfzfqpREu!ESf`WHt7G4G+H_Y3Wea_5lgJe!^IbQ7N3M}kvQMSi$=IhJmdO1UzqjI|v7<(8J3%^lXF2^D*)GUWbLL)BRY&qqXu;ZE&znWhzUib*HwzY;JPHHYNV+L~Bd+VE4M23KDedjP13!xE;iMwS8oinYW0$;um4=ZYV#a~vu)Z)ia(CiqF0Mo>9~#jmpM*^s>Q17%eV>dxe;on@e<i903j>^3p`IU!X5`7HN51W$b`;d#0tv4TFOuN!!2C2RuddAT>V@&oog`@=bttPNx!oT7i?h5%n^5-ZpPdEM<@W4b5`Bt&=wWe!Hx=K*NwB+U>1K^Z+vrh1{;+Dh$dmY6jm&CAM?MkOznL;jihl-%AxRJ#$wzJ<22Mtt0OYI#2~aPqaK$It3~P@whEMJIebw_&^L?UT^k{p>z7m!H)+cQQY=_@YlUL>7Mp*v#ByzSf)nA?7jmVCo3RLH_4AKjkQGz=4QsiWZoY_m$cm@CG|EkBpb5&h3k4CJLkybNK^IzQg!&%yJhPU60GpE$(=YI0b8FidK9DC1-6X3tONt8~-VM@d4VE_Ad?p-U0J$SL_B2#If469A<_I^1Nf0nWSX9>6d`(d4O@VgzqsyH*YN<QyG;2)HLq-g-PAU!_Bb#ra`<zKt$uV<ML-2|g`fe)?tUIajN*lQZTD|z0tu)nEzuoSl?u=qebZvb*G`^AgX!v|hTH6Url<fzW&kZjvI)`+WGNp&@*vB`f;O^kA?fC!IO)&<8*j!==6;Pu-c#hOpK>C+P3n;xoUjMbd^e0}z~IKJkWRg1Rfy6tNxd3WHxIrOasRrTEXmW#LR5#j?x>2kpg{)Lza1qKl=(Z#wF@ej`Ox-gEfNS=R#{Ey^QqYf)M`Tyq3ptm5=;4)bM*I6^QR_2V4N4~F}_+6FjR1Exq8dnX($(D3%-79{qfh9$LKTng=S1WXX;;ZHKhXnYswH55ZU&7VjT0(c=moLwZBLD0J)QJBj8(B7RhHEQ!;ch?`H@sN1@fT1RsMSh@1a*|szbS`Gi&m1Q0)Ocx9;@L>Mt@g}J)C&JYq%@UPpxQo(bUV(Edb$!gnG#~vg;PLW2#1k8s<-s|7oYoD<MfWu9=qnlA0LXbnrQoN^Ajkib!;l#sQqdy?}C+EZ7t~9x>~jq0SRvgPez?SpmST;%BwEx*Qa3hIP9^QZKIs<@;_)3;2I=9Fc#THFV;N$JI$xTg3nC1&}pOJ4GYgZ<egm7vDA$x(h(2ycugw3Qh|XT>pQc6p0NDa?v%TShNxv(6LYKq=;^2yK(G=&%M;mzPrCU3wVH}_pu%MpUXU+&e`Vdwo^#@!#=VQrFO)Cg0o{Tg_V`4mZtdKvQ4i-&-?i>s@tTALOE;l8QS*BnG5{b;;e8xpx&mwbl!qpTnx$|nsE+@a)p4nQrQEv{O_BE-_LWO>d{u399}prjutDpr1D|s-7Qad5=!7_<o`pz_yph~Nji{D&A_}(#8oB4KM9Gji}?BRS4%(?bfP8R_J~(zz!5Y{)1${BB^#3=k*FimKM`2?KcN7%6KWvCBOlqG($!%^bwbTB#@pifS=Mk{oVYDo>LF=4DC=i5NIqC+pvQ}xQSi%uS3(M=Gh@X1Q*VP`QjL&<7&*GKA;)@1-id45G0mGI4b+^kPrfD15I?6%_m+k$L)@qxElWH6M>n${k{yLf;}@xwB<QiB{@0EN6ae_=FsK6l2mg}4`o{(euJu)6au{WIVTvTsL2N;d$%WIaEKCh0$A^|&vfa22zn3$hVO7}wpW)WGwcz#UY@HmYG~hn>E4C`@NN-Z>?C|2m%WeXJ2WTe+QpNg{Uszm)^`DVGP0{=psq#{I`-q#fLO}BfYj*ruv}_wb0(c9`0g{i&MO{cnqHgI?P_Z;8H4OjIBq>(_811%$N4oI|O(jC7a0vCg;y5$Kko6J@)ZaZ9|1xhV`H*T90HW80ap0eNOw*(O8N;q)jP+Kb3QNfdJ8QZrU<Vl~5zS9r=E*qb67M1+yW4So?SkR@fprn>T(2NEZB07li{r-;^%3GcET<C*=0A?mVhwWqYFxYLl_LLalEXOPD0n(gn&&j{R-6;DMl4C54VflP1EhKG7UyidWtXhz;9u^{{^u7FBk06_KhHdZlr0#JeWH?EfY*GQGhXH`6`#06#ZJFGJG$?coPwEVXl9|ABnk$K+D_3bA^*orq+~)}N!0cxMX5rl6tE2e3CK&4ocp#(g^4tuQOZ|m1?vvM;xvKq%=pNJ;HQ#Th-7lTU@Ft-w5FReY}t8-UJ)?Q)q;WaPqI4vp+&mH@{63l3Y?kHfxW(2oEUxbe|lNVc^U|rygP{(Q>&+(tG{=}NopquD;i-XK7b!kO-ddicF_6q#C@5p!8j>$ZXN;Ac)4%i@(H&|$d`W{kZ=bMbT#~^{yEj(H4?HA?;^pvq$bg`{je4=18+7nKDY$(1qd`fhWx|fAAEh?E6rF2w*!hd$6jtIm^+amEwvNx^`5;Fk%0Jj655Nr85w}<Lc!-ogj6oE{-igUQrE(AAfgHz(CDPKM?u-R;K!JGs1zojCTvnV<YZYWYkF}IqJ+cT1`$GJWV!8=pF}m}98IrQ_NV@~;$<6ao~HHRvXAXLd8Ae763|lT_16p7gYv5dQzs^?(bb{uesvPb2YIHK(ccy)c|ZN-syK6s_)in&sguvI0r~&HEdZmuU9z6A2XT?J+!kl(E+A__XqEj6(C5b^HzM#$H^GfBaeY>gH2}ZK9XHt#?t6q-ZPsm0xASzVWFNy5snSi2XveDn{$%ryqe%YbUC4}>f&a7C;WZ~|aV%H|Q44^A_QU%Ah8>li1cmCP|KHo3q*Jnb0P%mjGgk@A8YGybZ>6-o|2>W?`^4J-U49u2#YChhbTX`E_(x4H$x+p`^l5IIBw_dc;xz{i@2rr2t7MhD38aV+>eF_KvF6p78c3iVR?%gvn_TG+1M;F>G9`Y-$*KTDvP)-LTlRcWcIDRvV=D%3j_N>Qz8X=!DNZy<<X?#`gLsg<_(vn5zXN?PPF8}*UHX%tyq_~yd^Az=I!_jCfD@b@6|;CY9OGTYH2s44GaYM$IrEFVD)s^?%RSWm@9VMspkmcF46s4LACRq)XN}}P=l{&kQi}Quz^Qok{kls^e!FvIZ<ie>E$)=%)#A)(j{1DC7x)F>K%a8MCr19itAg1Df4|6l>XBPIH-7cG9ecep-AU>$a^{=j6gLQSP8|YD(1!yb2_atO4F^sh>M!!ofk#02C#JEAeo9-JDrQu*<CE@qm20-KM%uhV;9pdjB&&CFA$Ljk+=4Z`fEhvJy@(EoPKp+6!b#E7Zc@kYUuK#~<QX%#Rmm@A1Eks;W`TN1LNwZLQr%4(uNN&1GI`Oo;s7~v{?l(xBI>Jo)763n$sf$C&MX*uNj=_6A6$TRK1sr;M|8k)2K49^BF4V7<8+JB4uhS&Z-;)n$h>Pu-ghIPJBi(}Y(D@L%?H@V3ugW=)SV7?iR8~c0#d|vk)DZs;2&69@)Klk*W~{-CqP|TcZoCBQ8IsbN>P_dm(ndRXG|X&v5Q^jP09D6OVSV@S$E|ZAhAZQfyifFc^Axu9NQKPPNE+^Nk60K@DKPG@(*%UCk+@ZnG_TLMDp2o3%1;%1uM9T6p3hQYJ`mZSf3B53KG$wA9NClMF`k{Dz-E|f;Sj7ywnYT2Uy!g>5oVced2zKEEvF~_MB8|y9t0X1^J)O>w)&caPL;Eh+Zu6X@+LIqyyjea^vl&yr0$rlpcB|%@{Sml{_NkA4EGIK_{iFQAenT&KL<j%0AcWpo9DlT9MDE$+xX&V`cL7f%iir+FzSpw)2l8T9mDg*&(2P&i{)$|Hrcc|HW7EruO`*g=wDR)py{(*zEfOb#YDz@Izj-4ss_!{z1qs&54V4G4o{@TXV^d<GN*ssOS=sLT`r+$TNY3kKN?gR-&6X)o8!#34Df$e{Hygt24tFATkSNeAZ6uPohdx$@2v>>hF}~m#C4HRLfE2%IqlF$}_cUcKIb?_gsP%+gQ<tO#~nWroh{9kPylNX^Bfx<HN}RKv`#b6Yx(xuDMwpKM7NRODmzhSu~#}mCdN)X3=uDJdTaP{I4y*HZ0HU8c~IG;Gg~c1fCk$0nMd`vCg_CVNL~IC&j^<HPo+8T3#eGh;sa{?EBJB{CTn74CB2wHf>8l_!0e<Td?T`Y{P=9L0Cu!DQi9;wR07B{)xrM79bSrksgM$pjQU|FY9g@lFtUo%aDT8am)blQ<xqhJ4ovwlG4KDFlYOlnLu5T&@9p{zg?KRK6YJ~U7wmUst7GoJo``!^|HEt&V;f>icAS=w4j68l(rcmcOJxljYc??2OeH2q_D}KBmZ;4fb*7@g{d)W?1^YttBH<6ovz)53)Z0>7k|$uNBpz=Pv`$&_lS*Y$@6Yf+h=NT$jn$tU>lOirUa-({(rq-0scJCXj*jWME+Cdp!C=;uK4(fbJ4SJF7xJESb?wOKO+CP6ME$T4zt5R@VCg+UUTe~lI>1J{^2CRai1?tp!j_=cvT9lhBO;)DeBR#k4E?rIkezz0q{Rbz0HlXh~lIEBKdIZkN5}AT5(7;qfb^HOyJZdNm~Yy|FH$I)F8t1+$fV@oi@L~!^K0%({YdxPc3eIvF;KzmnLcOxfj3Vd<QyoMtXnbMj~oqtHwyDcbSa6u&GtugtC{`BYEz+`Bj2I%2F8X|1093!5$tmPty1j>yK2qI5|iGL$)s<!it3cSt%sPivg4(<xIC^(<z~02b<V9@<TVJ1IeZPU%%umjUuZe^&V8udBa&+4WI)2i3ib3lK;z9!CVSRP=MMoIrfNZ=m!AQi#)i1<!pWe`M(who6rGmV*M|3=F6<{ENw<<=;VyI`;NPcmu8@ts?yi<B$Chdfg8(s;8#{6KnQ|ulAs(WBZG+Y$S+1|qXlR96Jf^PztFrJoBvvO%Yi=;|4TEY>kjc=NC*B4<dZPHTtY>5%aMNyHgbog<Iss=AkrMDnOg>eu<8&jJH)FI?PD`iUzy>Kf3GW^PrbyKX1vP`shcr1!@Z)5d2^ec|CEB%8cibuF-0}5nUOsUXkXI72#vi+@)N_m%m@{sQcV~TA*BdWb#MXX_FbR66jGv2t<M1|jgbH2v;gssXALmfODG#eluXo*5mN)A1L~vxa{ezjizW~;Dx*ntFKc9X>m)KGd-+e)1#C<tu4C}Buxe*+3|~k5WB>LN+S3G{h@zR+KOWO4!Mj%EuIdBx`qEGRah~q&2R6w}nO-wc4Jju$BpLGy#Q(BwXdf_x`A;G96Zv9B>g1p95iL#*A>n7nhxkALb$*iEweUD-{(4S8_{Tg@oaHS$k(c<?b~`-+rU0-CMz%aBq<fjkVbbffi^R|Vx|20;r}X!1Sdvp*dDo8p)=702%(Xa)?rymR7xNZuaM~1U{kDtON`fZKIytk2|0A9MI7RiOe$Ol0phl(<PWAz>8F_Dq9r$4V_q`-gP>WMiTA3L^wmb*`Cy!ZpKVKEBouuX>s{=;r#1ue5AcGZ#MNxJya>h4H<H-Nyd6d+>SwfJj5de5PEdHP18ycjxga=2RZ|$VM$_N+m1LD6OSGO|y`(xkNeuBFJB%z6R?6%~2EP0K>p9(g*Gum_uOHtLPgND;r?ShlIe#6NF|3dOXw9{x3<MmwqWrtk?pljrI-Plk2AuaXu%nEWeawx|7C(Q#H^UI`V5I<^>28zWr*5{Hg(agIDwE(#Yk8Ej%H?1Gs45{$)z(l^X>;A_^=*u~sihOEBE;na({n8yLweX$iOx2(aZ*9Xdy5}0JlWCg9IPxTJrkE#J6rX%?nognj$R|QviE8JqLriv3f|p0W7&c%A3BC=PcAHL$_=Q=qY4k@@9E#B$A_{sVLDq*f5*Sq>q)$^yfZ?-@mTN?5lcg6;VWR|`XLRTDmZ9(ef9AyihGk^LK}XaesYjB$%8z3UT(3>Nt<p5v9ZfPOKDNSNy0Nck8SL@PC97`mA3^O45<~NdIiEFhbwqNQ6YRQ#*zBDDCc=q3|K#-lQTRCVvBK1deBe7QEW&9S%y))I{v&hbe2qkuu@VRbN7(YpI4`z^88ZIf@+s36&;;?)<mjY);4lE%rMudk`Tace`&I5en;N@1asnQJ8=h~@?)gP11pSn*9#)(LW%w&nQ#C3FZvuNtTd6S72$DxqoZ*9ik>Q<f6xnivR3K!motuv$zE6q-(rq`LqU?C3m6!$yc|!1Wm*!ctt%!`qLeu(P=NN*&8P|3bDl9u_2tvJ|QuRo>UxLR}4oHxHPLp)tZx+4iQ*XSAM2u60eYdDey@h1{2;_f%;C|mAgadew_5aX{-ki9pL*U5QPV4ShW~Rl@7VOfzb?_h{r^Lc6;Pc3hJ_X7FiXFbl3`a;{3Pp_@K02Z&!e?z%BSzuV!t@w|85tFc1;rPYH)kDAnV#oKN>qycPqH2!IUWjlagnva70JFtGC#|E^~2vPG417o`6MKH%}$3twn%d7Jrhp3DSPfu0&h<OZ?@+y7ECo#y;B{BWgx$eq`DH2PDy@Ej*qaI7i04-+enBHk&g^RO)`^Ybw~HY4&umL4)L}}cofnUCtsm3QCzuX6M|p*$mbFHMTXja+az+LJo3^J%_R~`NQAA2MD%76ltc{v+fQlhQ6)++kP<ed4EQsx>(loT{wL?VD9s6$!m{^Aq$K~?3_TLG^CGA|G^2>Iuk8dNbdQ;6XkYy!VIJA^0AVUg*xxTlen=Q!?0Dtd4*sr-$7P!xx^Q7vFdh;Z+4q3aldC%xR{G*w<o^wq7<G;GXUGc`YtGM43>HY|WEeF9@Pm_mUYZkP{b}Pc3Ap*`(b1p&0qWGI_9xB0YqY;Ify_hKubg@zpjs#L=`?}tbhqy$|Hp*35(EBMmqU`WUxMh3nFg``hze45o*dnF(JUC^pH7~=<k?E2vK}ImEdQ|14RWrbsrjNqY8C#{qIq`l^@53pCKC7+K#Zzg2d@)XqW-dzaKKK&pV$;vq{5`Egk;wgGjh?d-<$)xE=;_hH-i+A^JYN)u;YB!ih^O?p7@xpO!%=Dd?1_A!1boBpEaPq_p*j=Mz0_FK5ON3VvJa4yk?|vtj}>+hx|iBplKsZtt1|c-GOIBB{-x6wOO`{c6<up|1DtYpb{x7qJ6qfbEYHs3E*D^QX3e>`Xi?;Q#%By(5#R_fE@9U#YvA3ik^SF?~|Qo^(6k8(3};<y9M)`WB2EN67>8%^M$01aO9>&tVRs~dgvE{h&AKn-(eX3A!Zq-c?6fBI5nKL401=%8+QISn{@*I$6r@x`Sqj$yaqdW(;-@7@sE6)pXMWjUCvv8f9{GCpc}2EYR}07Xg~5xyK&`dLUBf><cf<N@QkKGssbvc9n|0Rw6>cuiGKZSgWAT_SMwHRo<_#-wi2M(kUB{sQ#oq|KeR%hJBiM=gY*;9hBIay+(~Gz7bgv)PZAbHFYu>~F17+#Ni`D7jz?YztM=S{HrgrV@ITg{gG2Zyu*f2{+KN@f->*>f{~+;AAbi4~Vi19Z;aNog9F!CFcgrhB&PUo|^QUAAoEaY^gRohF<mEs2Jd$>j+$s@Qos7N|mbSCnw<RxWC-#$EkN3Z?b6?LA|GJoetOV~5z3q9L*g}f1D_(~5LkBduLzH~gE(Qxg{aqtQrUD!VG$OU<>CsYHg*|(SEaVig*oNsW$iYMYw+f#j{(=9m>11BfOepbVNq5>WMTWngH&g<m%RK(oc$U=zn$`kh8m11*dvRqos*pYZ`|Aa3H>EgRG{4@M{nAR1lUFzXAHC4ejnMmUqI=+8rM@*W(CjIVIMMu3H>u<NTTv6S{v_-lP%JT(wtc_qz$Yb-X}=UXAE1tle{caR0Rj2CT|}Lna{}eycS!iFcK#|WwTOS@AEf%FnKAG$@B*-1{24!U+pkJlUIE<VUy<Tg9YUld<?xfEfTEk$f?FZI;1N_2T7cFmb$^x2P`HbsTheigB85^@Ry}xs;(s{wG_t6_KV_x>%p}}M=ECIYqIHlw%cxaVIdA38-=tadi(~RgRg{8^5!=VM=~7ahqyEodIwUltK1(C`wVkxOO9z#TT2y_J)!!{yKw58$6I6ebRDUnB2E0NVbxEkY8Kdy$Z#o(C)z<9wf#YorD<8W7&gmr(HW&MI_``k0cX8}l^@*D?W7)$;)gWJh6uA?grVM7@lO=~7Ik^P##Z-)n?DPif-yj`hDJS^PnGf#KUAziA{m@Tm6qNtxgxb*`0eFhGQPenW94`MOys^9)W`0LAM^nQDK4%4>T}V5}aTET!$;Olf&%W7qiO#{cVyXit?=o+>S)9a{uZN`w#s2d6?THt;bUUfKJRlc2u8-(_H}?4~eOq#sm*+|;6Q_#CRK&%rwlVxbHm9%LaLJZuM)9Ur$jA?=k9X*oATMpXg!=*I+Uy9Ie}JPJQN{f-DT6iQihU=)5haOr)Zg=rrWTTddUN?7{P)e`c$IFSWv40iX<oOLop^WRdfSda)<X|<-}`pxp%&!KZs?k?5q{WpHB$zp%5Fl}3@cG7x-8S4ruAUWhSBeVpLYl|XsFZ%6l>%pCEWEYP-Oe_7BV0A{&}g5>Hy@1ZL;e|V&?%*f^*3S{;?NQuQ`Qy3c0B<U?=1s#5~@6ny%wT1-y4Q@WPE<bIJpp3eDo2K=ABaL~k!m{m&<U3Ei1S6x|fL_#sq~3N}5G!?gKu-u$JXqm0^)GEK8T8%n|7f9t2;Rzt0VWy>R`HVoSs3d$aRfbpSnDX??Nx!VV9z&i|*5jlbfyWqep&Q9@Wq|fmid*o8BK|%n?Y_YTDW>WK}XuZsl|8GAHEM!1ZLfGG}OjV<@&Vu3L*z?FL?Au0=x<ji06f8nJO!x?x;myADa)IO&NJt;=i+O&Xk&!xGZqfvI)?gL>l$qoKA+Q%L+a?P?87HP)4$;)Wj$42&fN}=>Q;F%g!)H{n4JVoWV*RBr{;}?s?D*wNHeQm6jO8W<N#|--keVDW&We^unvxy?iL-eWcnaJIB#mG@CH$w~;&+k!G83Q2$G&5<6_a(+WZPYfsMkYkz_V7)^k(02SM}rFy<>M4-1R*--~IVCMdRo7@cGtkDXl(?%DINU<v9{1LtW092axT7f{v&=MKV7=gdKqlUzih52z~<EsWP>zYD{^y0C+Dw2};UgSwE+Lvtn%~RM&YUDQQH2Ms%O+;rnB{xBAebV>Hf7nu#q0KXfCX`*>l|`*PrR+kq8EW$)7Ejvj=f>=ieeko8qzyb_>BN&we6#S2b<4+#?_mrUwsM%ggC@;IQNW*e6P@z3QSI?;0S$%57oQlml+!7eZfpONgpZ3IOY35T3dXQ<|4{d3@GGkoM6#Qdg9mN5-%x#e8s<B8yN#yT|o<gX}^m-D7tKw9yMk$-4xCk=X~xXc?HaqW6gSq@WmZXq)lC#b+x0{7J*R~NXe<WD`~_5Z%gKQ{dLH5$QqbLed?P8`Iw$8pWNORzLMMxOO#XQ={J1O~(UqZTZ?<ddRb&T=LM{O!{CNkH08C@Vf`pDq){*G20Y_}9|->y7ERW#8k8|4T1H<`<0+Ncsbd1kPLVkBjVGJ^Z#7yg9J<SEtUFrb-^+>zo-N4LG0aHAzqW(hgu}O4EqQkA0F_SOLg7BYlSW2RtiBsQ7NVC5J&3pyNSMbrg^z{)rU$=r|Nl2N38_{~fY`5mUF%tUy2Z^M*%;EO8Ll79A2K`7L%Xir7n9hYQoZBGWX(`sXZzSo8UbVQc|zM-&|*$-sBzsIHr$6~_8A7dF-9ypbkMvvj}$GTUTAe0U?T3)X5v)hUjHlwrRk(m07-RAko6k$KmQ{BfBB%_sGnGl0M_z75ao=E!%kG1Dnd)iT;my3?e4nQbS(=#)-No}Ok<?zJ>+H*fA04CkxU*E@3;+jDO#zArSq?|a{g0nFbVyB_OwdQ4;le2Qkh!(14g?anRvW$mK1mos2tYa!M3;xsw>CDhjiD{0yXX#R^l%JX!fjrb>Z$E?9J_9Qn=f<IVW)T~XaO=8f2U7!5GOU)j@KU?JXg+ew$SCDQY%EU1>+la|zc2;2G|Gep;3qI_f^yKKm^ypDUn;n0Zo8}YRcSw+nQs#jL=Db4%+BTM*7{dSEBELNH-$9}{P3wS)xe?%IRCy94d+~Nm(McQj1F~{J2986K$vSYh+yc@oUa~%x0<74DXga1xwcu?%@}*0fA>_q#mga1sK5!9BGUk8Yaer*bNZNwbE#kkQXA#vv?A!qqhq&&5uWJ6QBj*>E**J6L$6DYIJYpv5a#JQvC)TJLIo+MxNm*JceKVo01?4AxImJ>4sL9%8b8Vo>06cUNjGU7pvs$eGY1W80WmgQ$&x&azmbsDvt{;We%QimQfw@HWxCVfe8g5x@$EK5xBj|}Zc<l0v^1puc$CWum_}DgJ-qct`^UJDTPyp?k97|aSm$4B@rdY5S(t>|6*h6~+dxt2qU91>-f*;!<y;D7jKd1C~1m}5UnXXU)Ff2RRabaaUt~$%=4!ryla~~!Z0>8KtQKW7B_UarM{cXkH-mxDnm>-)+M+vT%33!$C1KH{!OMGOK=G+q@cL|2lxl+P)iT{3{A&Xe1`a*7rjlln0WgnaV>th$bnQI-qqb^pG$)dK&YOokJ7hL>i*23mDk=~8XsOBtd!t12{8zU90Bd-Vr7l5<u5u$vf?4lf?I&_m7tKg><56PwhGqA&Fx~*8497Z9o#<cq$0cSW)&cEQ5gzIF;NWeeaB!0yMhBOO)0SiO$gX*Tqe~o6lzz6^>lIB;e1)7v6vF5u$P1^E`Zt9&9Hi9&Y_#gb?zwmJJk}h)QcI?k7yk<<X<K#5}L6f>om*Bun`VZZtsuraN<6WPaM18?VBdQ6()7*@3Ga#)Or&lAYyK3q~EAg+(c@p5N(exh^;QCVw=s&)S@Bg<OnNvu(DY+5S+?~ju^Uh55h1MKDggrafu;lv<PqP)d*|(psSV6dINj3Q6VMIeSsyS0TrU5lR_L2C~+59-ePNc%ejy32y4C{~huLY$I`c5_8wN3i#yiL60l^wGTPsg5K87Ke}(Vj<q=%aIWcH1K5u7FVsup@TpnnoTsJYRQ+$3@SU+3*ocMp*x1g<ZU^I>pF8blT6#1ebXb{HV?glXMWu;-8K~g};8gA3)fUS`?Rm@bWmHi%wkC%b9n5k`l{59kSn5A9;Wi=zauPr5cn@N?w5F6&&KNuy!}119)!a%%>}pmwWb)UF4G#bFd9?3y84iI&Hq5r8!{`eDNzu7lyc}!z{N_Tv@+5bbRO}4)Vs<rk%D!Hx5dExjuPWoG1rGt(XG*s~%TLo_^aPQA+bo!FrZ412$7@R>s&(8-br&z^ltM)UOpMfv-NPyK6!2z<)s^x(T&a@N;&GkJTpqG@lIde-by)IHW^Z4pXy1iSCtzTx%;nNcntjv>w;(c;pCm5NGY^5Bc$db*B(@HaAJLy&E2RZhU}ldnd;-mVxy65S9fsnw&3Y$an~kgFT4h#W}wC<v%wZLhv2xux0DtVzw{)UeP(@`@jH=IGIfYexpiulZJzUtP41l)K&tLY58+-s8xq(pIr~-P~4rOU5~IZ4dyF20+d>vzTBR>J0@L@kJt_s@B3C_C8Dk`Pyc?I{&bqUD!IP)qo2>yZySLxO#kzJGxn(!eRJg9&6+pD%8MoAS>6ap&`GLGK?xR+iBTZ25U>&a^4HV6@r0&j4Or(&kQ7?laSiD6X+m8mnx-RbDmM>bJWcAz%`l~-!|k*Y0XD(^IW-ApM8l^CEdMa^8TC<Ev+Wenq*Y9V4<@HT1KNmxHiAU@pMW&T;aLBy<t5gC*&!k!?&&e)86=sdS$@<wfYm1D+v!m*{}*h6!sIZ`pUwiH^7GT9;uqh6x7I=u&i@oaf<0UDlNc}Z|B+8}wlH3gsm^l78tD%!&$5<nx3J_DV@G2Pn@PWg)SrOXutW2cqiasl#@q-P_l{e%Jj=riTeXiZ&knEKM@tD!DQ8{{t5*H8hvV@1#!Mw=*-jX5_nkL8_S;QcD+jb`t|T?BoNmP{+4hS%D3=N4X-0pwU~WWYKxMCKfJ;sbo7SGsn+N~-7p(tT*4T_-S8BRxbCnKuw1-|X_)8-!2guo;9Xkn0!LqSO@J{;~J$Pj|MeZ1u(I0X)34$4m4|=r>uIiDdO)mhFw}3X?g!Yke@Yb*e@R@P3F`(!jw`AQe-Vds@V^6?3_k&8r|NJyv!63ct_~h$u>AX$2I5WCPhZ4LEcIJt4fS-(Sz_)D^Ul<ZS|NEX_(TvG^NiC;;!s!px$O}WsNpoZUuNJL6lE0Q!gNl8>gtT<hG$4TZ59_h}#D{(=Pv9ME4k5}DcEoW=S+EY1C_0l}s)SU?ctxjV)u#kP*mMYwBZ|D0XOq9EC$yIfCZO>WosXfq33?gBnp4tFs2`Th-GmbC;4GtU$CcfTfo|bLvYSQgdCt&?DaU^N%SnX9{9DXbydKq*eUes84a{(}U;+QSTCnUp1eKta^W3~DSSY*trKF&qP@6`6h>!C~eAp{3MKr+wtK?ijJ7V8U!#-GlV191+h{ONXj^)J{!IxFo?0WuBG<@U|Wv#<lUQ}2tH3Ba`Ih-7)lZ_=Z#USvxOzvQVC@$N673%LU>6HyhUVev)L)1Pf17|_~1v~>nu2U~4`C{xi$0{LNmArrz^%#JVZr3YD{-Jl2P)|yqEztd@<b)(a1nVx@@*E%V3_F63ZM`5G!@$Nl%ZnY4usAzbBqLfOnP<&_@=H?Yk#YVnC@ZH)#dTqVWMElabw6i90zsa+%<21Sb%$WQ837Lfa6xh$`YwBUAa06R-*>b6E>a3MMMQlPQq?2)A?kj9{5-8gn(D^Y`@oF>Ccc+8oY6_U9*7!+>~VEwO7t{20WhiD^+?K5E$Z(YUcX1S;S}wAB&DEqZFYpI%@g>f)&lz&r6c?3zE8eIlD0#NS3m6fR7f}l8z1?f0^6@*$DTs0|Efbs_g@YnU3huqsK{B%z#40u-VdnOJTiv=kzVMU?@y@&H~(hIdJHPc@IPJy*1tm*y2@@E*+5?=I}#m0HA<L?|75{NO{d6~q<=UkCXppCb$=oMP#3gYO1+47!TQ|Ts%><B{AF=^6to>*KMu%~<D(|hA2Xc<C0Fyt1CId3am&dgxk8_alpk``h1e%}rf){&D6c4*6(3!S;h|vJg-`$1MoEpS+IV&e;2b?CEK^4=icukZvt+FT+xSF1)(Z#xQxD7bUBXI0aZ{L>68#*vj8c0No3L1+IbR`?HrJ|g;3cVllwd%kEhcb^Ki3kvQW#lCz;z0#ho1odBbW;|9w#!74+b*nbPJgu6kx?Jz(c|MFEQuY9cr8yL^fD<ig~|$LsD$9KYN}z{Tbw+GHKBOaH{YcxcUo@Tn>tRX(I}2BdThr@Mbk;!H?O=F|7YF%aAG4tEH*oeUE4fG%!di9H2HNN^BP%2Jqt5E7VOym)Ax5FY^41z%cw{FQvPfH}_LCc8&Ny!UARtM?SK^>!(!Ye33KufWBf1`lUcVDW=n#(wyhb0$P6^Q#-_CGGqOlG4(~B1PA&_O`F=5)b)s_5l6z;cL*tgX3EK<$|C_CBmO%h+VRpzHB+vp3!{1K&|yeZ4v`2d=Qgr7hZIT@7WgxXpL<1kOeEv%5*r0i%W>1LPm#3_QJ>+gfXhF{IRV}ssv-6Tpw9A~5RV`;F<fA0(ZE8;U5J0+XD|+|EvG-vNkE)tbe#TDJ*M8A8>VY1U{UIfk{!84E4JZdkBGJC$c?-w=?Q8tME%_%XY&zi_;K(G%w8P16f2MXj|V|6_N+CXG>V-PI)8BR3v*(d>;<h}hEff}8z5(&#)woM(xXtEXYr~OsJ|CE!zsNU)oDt5>=B>@V>|THdezXA(|J=BJCuev^u3Iw%g**YDZ>Tztm40`+i^YOzfDH8s%}!<q~UsXBc^*jZ<&$&l9(7n{3F7#{)<z?<){wJbr@39wNzRU!1JH;HzZgt{*OcC|FuOk)FO-cIcJ%H`iteI6NWh<@aMwxXxvOeo}U^+{z1aw`VaBD@I7=FZyDgupYfw=Vd^$Kb_=QjDFUgR(j0h2sB~cQyDnannIoU&3^a2@-AZ`-bfS9_k|F+=ozf*6@6adPbPBNk$Yy(PA>yHy&;v_skn#+DX38NFmPp0(6GPYqhdxQ#IyNPKRwJ)B1sDH7S=%mti+P}6sqdF3F7rt5TJmrN>`!Wu|B>FC1d_?aRP^kdT3p$PC`iOOW!!b}PXaXgat!{P(KqSqx@Ht`NPzrLT1<K4dDd7BtI7eC5);;cepW*5**;k<VZh7Y^U3k@kbmk4{g$1QKS}^|SE2lmqK5pB2wAm_Vf_*3{|`Q!7rO'
CONFIG={
 'varn':((110,24,24),1.75,'iron',(124,44,37),(71,15,20)),
 'thalyr':((70,92,52),1.75,'forest',(76,104,53),(38,64,35)),
 'eldwen':((60,92,64),1.90,'elf',(105,139,76),(38,88,52)),
 'durnhal':((60,80,48),1.30,'dwarf',(75,99,52),(44,70,44)),
 'khardun':((140,90,40),1.30,'dwarf',(163,103,47),(93,55,24)),
 'myrr':((52,38,70),1.75,'mystic',(67,43,93),(40,25,65)),
 'saltmar':((30,56,110),1.75,'marine',(43,76,140),(19,35,75)),
 'umbral':((34,84,86),1.75,'undead',(43,106,104),(22,58,61)),
 'troll':((112,86,56),2.00,'troll',(108,87,52),(68,55,32)),
 'gigante':((70,84,100),2.30,'giant',(82,101,122),(43,59,79)),
 'hada':((120,168,92),1.65,'fairy',(120,168,92),(72,119,65)),
 'triton':((176,64,58),1.75,'triton',(176,64,58),(106,32,37)),
}
king,H,species,clothrgb,shadowrgb=CONFIG[F]
HEADV,HEADF=json.loads(zlib.decompress(base64.b85decode(HEAD)))
# MakeHuman base head, CC0 1.0 · https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md
em=np.frombuffer(zlib.decompress(base64.b85decode(EMBLEM)),dtype=np.uint8).reshape(128,128,3)/255.
em=np.where(em<=.04045,em/12.92,((em+.055)/1.055)**2.4)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
dest=os.path.abspath(args[0] if args else os.path.join(os.path.dirname(__file__),F+'.glb'))
renderdir=args[args.index('--renders')+1] if '--renders' in args else None
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
rng=random.Random(53)
def lin(c):
 return tuple((v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c)
P={}
def col(k,rgb,kind):P[k]=(lin(rgb),kind)
col('cloth',king,'fabric');col('darkcloth',shadowrgb,'fabric');col('trim',king,'fabric')
col('gold',(190,147,67),'gold');col('silver',(174,185,193),'metal')
col('iron',(91,103,111),'metal');col('darkmetal',(49,57,66),'metal')
col('leather',(113,76,43),'leather');col('hide',(153,108,63),'leather');col('darkhide',(68,44,27),'leather')
col('linen',(172,155,119),'fabric');col('fur',(186,188,182),'fabric')
col('skin',(177,124,91),'skin');col('hair',(73,49,31),'hair');col('eye',(61,48,35),'hair')
col('bone',(192,177,135),'bone');col('mail',(100,110,111),'metal')
col('redmane',(130,32,25),'hair');col('bronze',(151,103,54),'metal')
col('verdigris',(99,126,88),'metal');col('purpleiron',(76,65,99),'metal')
col('sea',(68,160,151),'skin');col('trollskin',(109,130,68),'skin')
col('frost',(105,152,182),'skin');col('paleskin',(209,177,145),'skin')
col('silverhair',(192,203,207),'hair');col('blonde',(187,143,68),'hair')
col('wing',(127,194,179),'wing');col('vein',(180,199,157),'metal')
col('wood',(121,82,46),'leather')
if F=='varn':col('steelF',(131,75,66),'metal')
elif F=='saltmar':col('steelF',(81,128,172),'metal')
elif F in ('durnhal','khardun'):col('steelF',(151,116,65) if F=='khardun' else (102,126,91),'metal')
elif F=='myrr':col('steelF',(77,64,102),'metal')
elif F=='hada':col('steelF',(188,198,207),'metal')
else:col('steelF',(119,133,139),'metal')
if species=='elf' or species=='fairy':P['skin']=P['paleskin']
if species=='troll':P['skin']=P['trollskin']
if F=='khardun':P['mail']=(lin((133,103,63)),'mail')
if species=='giant':P['skin']=P['frost']
if species=='triton':P['skin']=P['sea']
if F=='myrr':col('hair',(49,34,66),'hair')
# Mesh construction uses separate rigid pieces for each joint.
class Builder:
 def __init__(self):self.v=[];self.f=[];self.c=[];self.k=[];self.s=[]
 def add(self,vs,fs,key,smooth=True,colors=None):
  start=len(self.v);base,kind=P[key]
  for i,p in enumerate(vs):
   p=tuple(p);self.v.append(p)
   if colors is not None:c=colors[i]
   else:
    q=Vector(p);n=noise.noise(q*19)*.19+noise.noise(q*61)*.085+noise.noise(q*5)*.17
    dirt=max(0,min(1,(.72-p[2])/.72))*.22 if kind in ('fabric','leather') else 0
    c=tuple(max(0,min(1,b*(1+n-dirt))) for b in base)
   self.c.append((*c[:3],.40 if kind=='wing' else 1))
  for face in fs:
   self.f.append(tuple(start+j for j in face));self.k.append(kind);self.s.append(smooth)
B={};part=''
def add(v,f,key,s=True,colors=None):B[part].add(v,f,key,s,colors)
def start(name):global part;part=name;B[name]=Builder()
def ell(c,r,key,seg=16,rings=10,rot=None):
 v=[];f=[];C=Vector(c)
 for k in range(rings+1):
  b=-pi/2+pi*k/rings
  for j in range(seg):
   a=2*pi*j/seg;p=Vector((r[0]*cos(b)*cos(a),r[1]*cos(b)*sin(a),r[2]*sin(b)))
   if rot:p=rot@p
   v.append(tuple(C+p))
 for k in range(rings):
  for j in range(seg):f.append((k*seg+j,k*seg+(j+1)%seg,(k+1)*seg+(j+1)%seg,(k+1)*seg+j))
 add(v,f,key)
def tube(pts,rad,key,n=5,closed=False):
 pts=[Vector(p) for p in pts];v=[];f=[]
 for i,p in enumerate(pts):
  d=(pts[(i+1)%len(pts)]-pts[(i-1)%len(pts)] if closed else pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
  u=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized();w=d.cross(u).normalized()
  r=rad[i] if isinstance(rad,(tuple,list)) else rad
  for j in range(n):v.append(tuple(p+r*(u*cos(2*pi*j/n)+w*sin(2*pi*j/n))))
 for i in range(len(pts) if closed else len(pts)-1):
  for j in range(n):f.append((i*n+j,i*n+(j+1)%n,((i+1)%len(pts))*n+(j+1)%n,((i+1)%len(pts))*n+j))
 if not closed:f.extend([tuple(reversed(range(n))),tuple((len(pts)-1)*n+j for j in range(n))])
 add(v,f,key)
 if not closed:B[part].s[-2:]=[False,False]
def loft(rows,key,n=24,wr=0):
 if key=='cloth' and len(rows)>4 and n>=24:
  dense=[]
  for a,b in zip(rows,rows[1:]):
   dense.append(a);dense.append(tuple((x+y)/2 for x,y in zip(a,b)))
  rows=dense+[rows[-1]]
 v=[];f=[]
 for k,(z,x,y,rx,ry) in enumerate(rows):
  for j in range(n):
   a=2*pi*j/n;w=1+wr*(.6*sin(5*a+1.7*k)+.4*sin(9*a-1.2*k))
   v.append((x+rx*cos(a)*w,y+ry*sin(a)*w,z))
 for k in range(len(rows)-1):
  for j in range(n):f.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
 f.extend([tuple(reversed(range(n))),tuple((len(rows)-1)*n+j for j in range(n))])
 add(v,f,key)
 B[part].s[-2:]=[False,False]
def ring(z,x,y,rx,ry,key,r=.004):
 tube([(x+rx*cos(2*pi*j/24),y+ry*sin(2*pi*j/24),z) for j in range(24)],r,key,5,True)
def sheet(rows,key,s=True):
 n=len(rows[0]);v=[p for row in rows for p in row]
 f=[(k*n+j,k*n+j+1,(k+1)*n+j+1,(k+1)*n+j) for k in range(len(rows)-1) for j in range(n-1)]
 add(v,f,key,s)
def limb(a,b,profile,key,wr=0,n=16):
 a=Vector(a);b=Vector(b);d=(b-a).normalized();u=d.cross(Vector((0,1,0))).normalized();w=d.cross(u).normalized()
 rows=[]
 for t,r in profile:
  c=a.lerp(b,t);rows.append([tuple(c+r*(1+wr*sin(5*q+9*t))*(u*cos(q)+w*sin(q))) for q in [2*pi*j/n for j in range(n+1)]])
 sheet(rows,key)
def spline(pts,steps=2):
 p=[Vector(x) for x in pts];res=[]
 for i in range(len(p)-1):
  a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(i+2,len(p)-1)]
  for j in range(steps):
   t=j/steps;res.append(tuple(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)))
 return res+[tuple(p[-1])]
def sample_em(u,v):
 x=max(0,min(127,(u+1)*63.5));y=max(0,min(127,(v+1)*63.5))
 a=int(x);b=int(y);aa=min(127,a+1);bb=min(127,b+1);tx=x-a;ty=y-b
 return tuple((em[b,a]*(1-tx)*(1-ty)+em[b,aa]*tx*(1-ty)+em[bb,a]*(1-tx)*ty+em[bb,aa]*tx*ty).tolist())
def badge(cx,y,cz,rx,rz):
 v=[];f=[];colors=[];n=32;rings=8
 for k in range(rings+1):
  r=max(.001,k/rings)
  for j in range(n):
   a=2*pi*j/n;u=r*cos(a);w=r*sin(a)
   v.append((cx+rx*u,y-.003*(1-r*r),cz+rz*w));colors.append(sample_em(u,w))
 for k in range(rings):
  for j in range(n):f.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
 add(v,f,'cloth',True,colors)
 tube([(cx+rx*cos(2*pi*j/n),y,cz+rz*sin(2*pi*j/n)) for j in range(n)],.003,'gold',6,True)
def fy(x,z):
 prof=[(.67,.23,.135),(.85,.206,.127),(.98,.18,.12),(1.08,.18,.123),(1.25,.216,.139),(1.38,.23,.133),(1.44,.15,.10)]
 i=next((i for i in range(len(prof)-1) if z<=prof[i+1][0]),len(prof)-2)
 a,b=prof[i],prof[i+1];t=max(0,min(1,(z-a[0])/(b[0]-a[0])))
 rx=a[1]*(1-t)+b[1]*t;ry=a[2]*(1-t)+b[2]*t
 return -ry*sqrt(max(.025,1-(x/rx)**2))
def cape(key,long=True,rag=False):
 rows=[]
 for k in range(13):
  t=k/12;row=[]
  for j in range(33):
   a=-.15+(pi+.30)*j/32;wave=(.012+.027*t)*sin(9*a+1.4*t)+.006*sin(17*a-2*t)
   z=1.44-(.88 if long else .55)*t
   if rag:z-=t**5*(.06+.06*sin(13*a)+.025*sin(27*a))
   row.append(((.235+.12*t+wave)*cos(a),(.145+.055*t+wave)*sin(a)+.025+.05*t,z))
  rows.append(row)
 sheet(rows,key)
 if not rag:
  for j in (0,32):tube([r[j] for r in rows],.004,'gold')
  tube(rows[-1],.004,'gold')
 for k in range(2):
  tube(spline([(-.18,.15,1.43-k*.045),(0,.20+k*.02,1.37-k*.055),(.18,.15,1.43-k*.045)]),.008,key)
def mantle(key):
 rows=[]
 for k in range(6):
  t=k/5
  rows.append([((.105+.19*t)*cos(a),(.09+.075*t)*sin(a),1.49-.15*t*t+.01*cos(4*a)*t)
   for a in [2*pi*j/40 for j in range(41)]])
 sheet(rows,key);tube(rows[-1][:-1],.004,'gold',6,True)
def hood(key):
 rows=[]
 for k in range(11):
  t=k/10;fac=.98*sqrt(max(.0001,1-t**4))+.02
  rows.append([(.13*fac*(1+.08*sin(pi*t))*cos(a)*(1-.1*max(0,sin(a))),
   (-.084-.026*max(0,sin(a))+.022*max(0,-sin(a)))*(1-t)+.16*t+.007*sin(5*a)*sin(pi*t),
   1.603+.148*fac*(1+.08*sin(pi*t))*sin(a)+.012*fac*max(0,sin(a))**10)
   for a in [2*pi*j/32 for j in range(33)]])
 sheet(rows,key);tube(rows[0][:-1],.005,'gold',6,True)
def shield(unit):
 # A curved face with vertex colors sampled from the faction's heraldic plate.
 roundshape=F in ('eldwen','khardun','myrr','umbral','troll','durnhal','hada','triton','gigante') and unit!='bal'
 pavise=unit=='bal'
 v=[];faces=[];colors=[];nx=64;ny=64
 def xy(u,w):
  if F=='triton' and not pavise:
   return u*(.24+.76*(w+1)/2)*sqrt(max(0,1-w*w/3)),w-.13*u*u*max(0,w)**3+.035*cos(6*pi*u)*max(0,w)**6
  if roundshape:
   return u*sqrt(max(0,1-w*w/2)),w*sqrt(max(0,1-u*u/2))
  width= (min(1,.035+1.75*(w+1)) if not pavise else min(1,.2+2.4*(w+1)))
  return u*width,w
 for k in range(ny+1):
  w=2*k/ny-1
  for j in range(nx+1):
   u=2*j/nx-1;x,z=xy(u,w);r2=x*x+z*z
   ridge=.009*cos(17*math.atan2(x,z+1.05))*max(0,1-r2) if F=='triton' and not pavise else 0
   sx,sz=(.36,.36) if roundshape and F!='triton' else ((.34,.41) if F=='triton' and not pavise else (.25,.46))
   v.append((sx*x,-.035-.045*max(0,1-r2)-ridge,sz*z))
   colors.append(sample_em(u,max(-.98,min(.98,w/.78))))
 for k in range(ny):
  for j in range(nx):a=k*(nx+1)+j;faces.append((a,a+1,a+nx+2,a+nx+1))
 add(v,faces,'wood' if F=='troll' else 'cloth',True,colors)
 edge=[v[j] for j in range(nx+1)]+[v[k*(nx+1)+nx] for k in range(1,ny+1)]+[v[ny*(nx+1)+j] for j in reversed(range(nx))]+[v[k*(nx+1)] for k in reversed(range(1,ny))]
 tube(edge,.012,'gold' if F not in ('troll','umbral') else 'hide',6,True)
 for p in edge[::max(1,len(edge)//16)]:ell(p,(.009,.007,.009),'silver',8,5)
 if F=='troll':
  for x in (-.16,0,.16):
   tube([(x,-.085,-.28),(x,-.085,.30)],.004,'hide')
  for z in (-.22,.22):tube([(-.23,-.066,z),(0,-.09,z),(.23,-.066,z)],.009,'linen')
 if F=='triton':
  for j in range(9):
   a=pi*j/8
   tube([(0,-.085,-.34),(.11*cos(a),-.082,.06),(.23*cos(a),-.044,.36*sin(a))],.004,'silver')
 tube([(-.06,.045,-.13),(-.06,.09,0),(-.06,.045,.13)],.018,'darkhide')
def skull():
 ell((0,.003,1.627),(.096,.086,.098),'bone',22,14)
 ell((0,-.023,1.551),(.070,.061,.052),'bone',18,10)
 for s in (-1,1):
  ell((s*.041,-.075,1.616),(.034,.018,.031),'darkmetal',14,9)
  tube(spline([(s*.009,-.089,1.633),(s*.04,-.092,1.646),(s*.078,-.065,1.632)]),.008,'bone')
  ell((s*.074,-.061,1.585),(.024,.024,.022),'bone',12,8)
  tube([(s*.064,-.023,1.57),(s*.059,-.063,1.53),(s*.036,-.075,1.52)],.011,'bone')
 add([(-.013,-.089,1.582),(.013,-.089,1.582),(0,-.092,1.608)],[(0,1,2)],'darkmetal')
 for j in range(7):ell(((j-3)*.014,-.077,1.539),(.006,.009,.014),'bone',8,5)
def ear(s):
 v=[(s*.082,.0,1.592),(s*.10,-.023,1.632),(s*.169,.015,1.663),(s*.123,.025,1.597)]
 add(v,[(0,1,2),(0,2,3)],'skin')
 tube([v[0],v[1],v[2],v[3]],.004,'skin')
def helmet(closed=False):
 loft([(1.626,0,.003,.111,.101),(1.653,0,.004,.11,.101),(1.69,0,.007,.093,.09),
       (1.722,0,.008,.063,.062),(1.746,0,.008,.023,.027)],'steelF',28)
 ring(1.632,0,.003,.112,.102,'gold',.004)
 for j in range(12):
  a=2*pi*j/12;ell((.112*cos(a),.003+.102*sin(a),1.646),(.004,.004,.004),'gold',8,5)
 if closed:
  rows=[]
  for z,w,y in [(1.492,.067,-.104),(1.54,.092,-.137),(1.585,.10,-.146),(1.63,.105,-.134)]:
   rows.append([(w*u,y+.04*u*u,z+.003*abs(u)) for u in [2*j/12-1 for j in range(13)]])
  sheet(rows,'steelF')
  sheet([[(x,-.148+.04*(x/.10)**2,z) for x in [(-.091+.182*j/12) for j in range(13)]] for z in (1.604,1.617)],'darkmetal')
  tube([(0,-.106,1.50),(0,-.15,1.58),(0,-.141,1.63)],.005,'gold')
  for x in (-.061,-.039,-.018,.018,.039,.061):
   y=-.141+.04*(x/.1)**2
   tube([(x,y,1.54),(x,y-.001,1.566)],.002,'darkmetal')
 else:
  for s in (-1,1):
   sheet([[(s*(x+.004*sin(pi*j/6)),-.015+w*(2*j/6-1),z) for j in range(7)]
    for z,x,w in [(1.544,.099,.034),(1.584,.108,.045),(1.63,.107,.039)]],'steelF')
 if F=='varn' or F=='saltmar':
  key='redmane' if F=='varn' else 'cloth'
  for i in range(13):
   u=(i-6)/6
   pts=spline([(u*.012,.063,1.703),(u*.027,.035,1.785-abs(u)*.018),
     (u*.034,-.035,1.815-abs(u)*.025),(u*.024,-.093,1.745-abs(u)*.01)],4)
   tube(pts,[.002+.006*sin(pi*j/(len(pts)-1)) for j in range(len(pts))],key,6)
 elif species=='dwarf':
  tube(spline([(0,-.095,1.65),(0,0,1.755),(0,.10,1.65)]),.012,'gold')
 else:
  tube(spline([(0,-.099,1.65),(0,0,1.754),(0,.103,1.65)]),.006,'gold')
def body(unit):
 # Boots, trousers and the layered under-tunic.
 for s in (-1,1):
  x=s*.126;y=.012 if s>0 else -.025
  if species=='troll':
   loft([(.055,x,y,.065,.064),(.17,x,y,.069,.068),(.31,x,y,.086,.079),(.43,x,y,.08,.075),
    (.51,x,y,.092,.085),(.65,x*.85,y,.11,.10),(.88,x*.65,y,.105,.094)],'skin',22,.04)
   ell((x,y-.057,.058),(.079,.14,.052),'skin',16,9)
   for j in range(4):
    ell((x+(j-1.5)*.030,y-.168,.037),(.019,.043,.027),'skin',10,6)
   continue
  legkey='darkcloth' if unit!='exp' else 'linen'
  if species=='undead':
   for dx in (-.025,.025):tube([(x+dx,y,.43),(x+dx*1.2,y,.60),(x+dx*.7,y,.85)],[.014,.018,.022],'bone',8)
   for z in (.48,.53,.59,.66,.73):ring(z,x,y,.051,.055,'linen',.008)
  else:
   loft([(.36,x,y,.068,.066),(.43,x,y,.079,.074),(.47,x,y,.074,.072),(.51,x,y,.088,.08),
     (.55,x,y,.084,.08),(.62,x*.86,y,.102,.093),(.73,x*.76,y,.108,.10),(.90,x*.66,y,.095,.09)],legkey,20,.065)
   for z in (.46,.52,.59):
    tube(spline([(x-.06,y-.04,z+.01),(x-.02,y-.076,z),(x+.025,y-.078,z-.008),(x+.06,y-.04,z+.002)]),.003,legkey)
  if species=='triton':
   loft([(.052,x,y,.064,.064),(.16,x,y,.063,.065),(.27,x,y,.072,.072),(.38,x,y,.077,.073),(.43,x,y,.079,.074)],'skin',20,.03)
   ell((x,y-.061,.052),(.075,.143,.043),'skin',16,8)
   for j in range(4):
    xx=x+(j-1.5)*.029
    tube([(xx,y-.11,.05),(xx+(j-1.5)*.007,y-.20,.026)],[.014,.006],'skin',7)
   add([(x-.066,y-.10,.04),(x+.066,y-.10,.04),(x+.073,y-.19,.025),(x-.073,y-.19,.025)],[(0,1,2,3)],'skin')
  else:
   boot='steelF' if unit=='gua' or species in ('giant','fairy') else 'leather'
   loft([(.025,x,y,.067,.07),(.12,x,y,.06,.062),(.22,x,y,.068,.067),(.32,x,y,.077,.074),(.40,x,y,.084,.079)],boot,22,.03)
   loft([(.018,x,y-.064,.073,.14),(.043,x,y-.069,.076,.144),(.07,x,y-.066,.071,.13),
    (.102,x,y-.039,.064,.105),(.135,x,y,.061,.066)],boot,22)
   loft([(.002,x,y-.063,.072,.139),(.014,x,y-.063,.079,.146),(.029,x,y-.063,.075,.144)],'darkhide',24)
   ring(.028,x,y-.064,.075,.142,'hide',.003)
   cuff='fur' if species=='giant' else ('steelF' if unit=='gua' else 'hide')
   loft([(.35,x,y,.088,.083),(.38,x,y,.095,.087),(.433,x,y,.087,.083)],cuff,22,.045)
   if unit=='gua':
    sheet([[(x+w*u,y-.071-.015*(1-u*u),z) for u in [2*j/8-1 for j in range(9)]]
      for z,w in [(.13,.05),(.25,.064),(.38,.056)]],'steelF')
    tube([(x,y-.089,.14),(x,y-.089,.36)],.004,'gold')
   else:
    for z in (.15,.22,.29):
     tube(spline([(x-.056,y-.04,z+.008),(x-.02,y-.065,z),(x+.03,y-.065,z-.005),(x+.06,y-.04,z+.004)]),.003,'hide')
 if species=='undead':
  # Exposed rib cage and spine.
  tube([(0,.054,.94),(0,.065,1.39)],.021,'bone',9)
  for k in range(7):
   z=1.08+k*.047;w=.13+.07*sin(pi*k/8)
   for s in (-1,1):
    tube(spline([(0,.055,z),(s*w,.025,z+.012),(s*w*.83,-.085,z-.017),(s*.018,-.12,z-.035)]),.012,'bone',7)
  tube([(0,-.12,1.09),(0,-.135,1.35)],.019,'bone',8)
  loft([(.73,0,0,.226,.13),(.91,0,0,.18,.12),(1.02,0,0,.17,.11)],'darkcloth',24,.08)
 elif species=='troll':
  loft([(.91,0,0,.18,.12),(1.06,0,0,.18,.12),(1.24,0,0,.23,.14),(1.38,0,0,.23,.13),(1.43,0,0,.14,.10)],'skin',24,.02)
  loft([(.91,0,0,.20,.126),(.96,0,0,.193,.123),(1.0,0,0,.18,.12)],'leather',22,.04)
  for yy in (-.14,.14):
   sheet([[(u*w,yy+(.014 if yy>0 else -.014)*sin(pi*j/6),z) for j,u in enumerate([2*k/6-1 for k in range(7)])]
     for z,w in [(.63,.012),(.71,.082),(.83,.125),(.95,.14)]],'leather')
  tube(spline([(-.18,-.07,1.42),(-.09,-.14,1.29),(.04,-.15,1.13),(.18,-.07,1.02)]),.024,'leather',8)
  ell((-.13,-.16,.97),(.048,.035,.057),'bone',12,8)
  for sx in (-1,1):ell((-.13+sx*.019,-.189,.979),(.011,.008,.012),'darkmetal',8,5)
  for j in range(3):ell((-.13+(j-1)*.012,-.185,.938),(.005,.006,.012),'bone',8,5)
 else:
  robe=unit=='cle'
  bottom=.08 if robe else .72
  rows=[(bottom,0,0,.29 if robe else .233,.17 if robe else .137)]
  if robe:
   for k in range(1,12):
    t=k/12;rows.append((bottom+(1.0-bottom)*t,0,0,.29*(1-t)+.18*t,.17*(1-t)+.12*t))
  else:rows.extend([(.80,0,0,.217,.133),(.91,0,0,.19,.122)])
  rows.extend([(1.0,0,0,.18,.12),(1.10,0,0,.183,.124),(1.23,0,0,.216,.139),
      (1.37,0,0,.23,.133),(1.43,0,0,.15,.10),(1.45,0,0,.09,.08)])
  loft(rows,'cloth',32,.055 if robe else .025)
  ring(bottom+.012,0,0,rows[0][3],rows[0][4],'gold',.004)
  if unit in ('lan','bal','gua'):
   # Front surcoat, split below the belt.
   for s in (-1,1):
    rr=[]
    for z,inside,out in [(.74,.018,.207),(.85,.018,.20),(1.00,0,.176),(1.15,0,.19),(1.30,0,.20),(1.40,0,.16)]:
     rr.append([(s*(inside+(out-inside)*j/8),fy(s*(inside+(out-inside)*j/8),z)-.015,z) for j in range(9)])
    sheet(rr,'cloth' if unit!='gua' else 'darkcloth')
    tube([r[0] for r in rr[:3]],.004,'gold');tube(rr[0],.005,'gold')
  if unit=='bal':
   # Stitched quilt channels.
   for s in (-1,1):
    for j in range(5):
     x=s*(.025+j*.04)
     tube([(x,fy(x,z)-.019,z) for z in (.76,.85,.95,1.06,1.16,1.27,1.37)],.0025,'darkcloth')
    for z in (.82,.92,1.12,1.22,1.32):
     for x in (.05,.13):
      ell((s*x,fy(s*x,z)-.023,z),(.004,.003,.004),'gold',8,5)
  if unit=='exp' or species in ('forest','elf'):
   for s in (-1,1):
    rr=[]
    for z,inn,out in [(.82,.125,.205),(1.0,.11,.18),(1.18,.13,.20),(1.35,.15,.216),(1.41,.13,.18)]:
     rr.append([(s*(inn+(out-inn)*j/4),fy(s*(inn+(out-inn)*j/4),z)-.024,z) for j in range(5)])
    sheet(rr,'hide' if species=='elf' else 'leather')
    tube([r[0] for r in rr],.004,'gold')
  if unit=='gua':
   # Contoured cuirass, overlapping waist lames.
   rr=[]
   for z,w,y in [(1.04,.17,-.14),(1.14,.19,-.15),(1.28,.213,-.16),(1.38,.19,-.14),(1.42,.12,-.11)]:
    rr.append([(w*u,y+.060*u*u,z) for u in [2*j/12-1 for j in range(13)]])
   sheet(rr,'steelF');tube([r[6] for r in rr],.005,'gold')
   for z in (1.04,1.075,1.11):
    tube([(x,-.149+.05*(x/.17)**2,z) for x in [-.17+.34*j/12 for j in range(13)]],.004,'gold')
  if species=='giant':
   for k in range(5):
    z=1.08+k*.062
    for j in range(5):
     x=(j-2)*.071+(k%2)*.02
     y=fy(x,z)-.032
     add([(x-.035,y,z+.035),(x+.035,y,z+.035),(x+.025,y-.01,z),(x,y-.015,z-.023),(x-.025,y-.01,z)],
      [(0,1,2,3,4)],'steelF')
  if unit=='cle':
   for s in (-1,1):
    rr=[[(s*(.022+.054*j/4),fy(s*(.022+.054*j/4),z)-.026,z) for j in range(5)] for z in (.13,.40,.72,1.0,1.20,1.40)]
    sheet(rr,'darkcloth');tube([r[0] for r in rr],.004,'gold')
   badge(0,-.173,1.28,.064,.075)
  elif unit in ('lan','gua'):
   badge(0,-.18 if unit=='gua' else -.167,1.27,.038,.045)
  if unit=='lan':
   # Segmented medium cuirass, visible beneath the heraldic clasp.
   for s in (-1,1):
    rows=[]
    for z,lo,hi in [(1.05,.10,.17),(1.15,.10,.19),(1.29,.11,.208),(1.39,.10,.18)]:
     rows.append([(s*(lo+(hi-lo)*j/5),fy(s*(lo+(hi-lo)*j/5),z)-.027,z) for j in range(6)])
    sheet(rows,'steelF');tube([r[0] for r in rows],.004,'gold')
  if unit=='gua':
   for s in (-1,1):
    x=s*.126
    ell((x,-.045,.47),(.079,.05,.075),'steelF',16,10)
    sheet([[(x+w*u,-.073-.018*(1-u*u),z) for u in [2*j/8-1 for j in range(9)]]
      for z,w in [(.51,.056),(.60,.075),(.72,.083),(.77,.075)]],'steelF')
    tube([(x,-.094,.52),(x,-.094,.64),(x,-.094,.75)],.004,'gold')
  if species=='triton':
   # Overlapping scales on the cuirass.
   for row in range(6):
    z=1.09+row*.049
    for j in range(6):
     x=(j-2.5)*.060+(row%2)*.015
     y=fy(x,z)-.03
     add([(x-.027,y,z+.022),(x+.027,y,z+.022),(x+.024,y-.005,z),
          (x,y-.009,z-.021),(x-.024,y-.005,z)],[(0,1,2,3,4)],'steelF')
  if species=='dwarf' and unit in ('lan','bal','gua'):
   ring(1.42,0,0,.115,.095,'gold',.004)
 # Waist belt and pouch.
 loft([(.958,0,0,.205,.16),(.975,0,0,.209,.165),(1.028,0,0,.204,.16)],'leather',28)
 ring(.97,0,0,.21,.166,'hide',.003)
 tube([(-.036,-.173,.964),(.036,-.173,.964),(.036,-.173,1.024),(-.036,-.173,1.024)],.006,'gold',7,True)
 ell((-.158,-.128,.927),(.065,.04,.074),'leather',14,9)
 ell((-.158,-.158,.955),(.058,.017,.038),'hide',14,8)
 ell((-.158,-.176,.94),(.008,.005,.008),'gold',8,5)
 if unit in ('gua','cle','exp') or species in ('iron','elf','mystic','marine','undead'):
  cape('darkcloth' if F in ('varn','myrr','saltmar') else 'cloth',True,species=='undead')
 if unit in ('gua','cle','exp') or species in ('forest','elf','mystic'):
  mantle('cloth')
 if species=='giant':
  loft([(1.37,0,0,.21,.13),(1.43,0,0,.17,.11),(1.48,0,0,.10,.08)],'fur',24,.14)
 if F=='khardun':
  loft([(1.38,0,0,.121,.105),(1.44,0,0,.092,.083),(1.50,0,0,.077,.073)],'mail',24,.025)
  loft([(.72,0,0,.237,.143),(.77,0,0,.23,.14),(.84,0,0,.209,.13)],'mail',26,.025)
 if species=='fairy':
  # Silver breast plates above the leaf skirt.
  sheet([[(w*u,y+.047*u*u,z) for u in [2*j/12-1 for j in range(13)]]
   for z,w,y in [(1.05,.16,-.132),(1.17,.186,-.149),(1.29,.21,-.153),(1.39,.17,-.133)]],'steelF')
  tube([(0,-.137,1.06),(0,-.152,1.18),(0,-.156,1.30),(0,-.136,1.39)],.004,'gold')
 if species=='fairy':
  # Overlapping pointed leaf skirt.
  for j in range(16):
   a=2*pi*j/16;rr=[]
   for k in range(6):
    t=k/5;r=.19+.067*t;w=.042*sin(pi*(.08+.92*t))
    rr.append([(r*cos(a)+u*w*(-sin(a)),r*.67*sin(a)+u*w*cos(a),.99-.30*t) for u in (-1,0,1)])
   sheet(rr,'cloth');tube([r[1] for r in rr],.002,'gold')
def quiver():
 # Empty carrying case, with an open rim.
 a=Vector((-.16,.16,.96));b=Vector((.14,.18,1.47))
 limb(a,b,[(0,.054),(.08,.065),(.85,.074),(1,.078)],'leather',.02,18)
 d=(b-a).normalized();u=d.cross(Vector((0,1,0))).normalized();v=d.cross(u).normalized()
 for t,r in [(.08,.065),(.3,.068),(.84,.074),(1,.079)]:
  c=a.lerp(b,t)
  tube([tuple(c+r*(u*cos(q)+v*sin(q))) for q in [2*pi*j/24 for j in range(24)]],.005,'gold' if t==1 else 'hide',6,True)
 ell(tuple(b-d*.025),(.052,.035,.025),'darkhide',12,7)
def wings():
 for s in (-1,1):
  for lower in (0,1):
   root=Vector((s*.10,.12,1.35-lower*.07))
   tip=Vector((s*(.68-lower*.12),.23+lower*.08,1.70-lower*.55))
   d=tip-root;perp=Vector((-d.z,0,d.x)).normalized()
   rows=[]
   for k in range(13):
    t=k/12;c=root.lerp(tip,t);c.y+=.035*sin(pi*t)
    w=.073*sin(pi*t)**.75
    rows.append([tuple(c+perp*w*u+Vector((0,.014*(1-u*u)*sin(pi*t),0))) for u in (-1,0,1)])
   sheet(rows,'wing')
   tube([r[0] for r in rows],.002,'vein',5);tube([r[2] for r in rows],.002,'vein',5)
   tube([r[1] for r in rows],.0025,'vein',5)
   for k in (3,5,7,9):
    tube([rows[k-2][1],rows[k][0]],.0016,'vein',5)
    tube([rows[k-2][1],rows[k][2]],.0016,'vein',5)
def head(unit):
 loft([(1.39,0,0,.073,.07),(1.48,0,0,.063,.062),(1.54,0,0,.060,.060)],'bone' if species=='undead' else 'skin',18)
 if species=='undead':skull()
 else:
  add(HEADV,HEADF,'skin')
  for s in (-1,1):
   ell((s*.0323,-.073,1.588),(.015,.013,.011),'linen',12,7)
   ell((s*.0323,-.0855,1.588),(.005,.0025,.005),'eye',10,6)
   tube(spline([(s*.012,-.089,1.606),(s*.032,-.091,1.613),(s*.057,-.08,1.611),(s*.071,-.069,1.604)]),.004,'hair',6)
   if species in ('elf','fairy','troll','triton'):ear(s)
  if species=='troll':
   ell((0,-.117,1.588),(.036,.043,.039),'skin',16,10)
   for s in (-1,1):
    tube([(s*.052,-.083,1.536),(s*.059,-.102,1.556),(s*.063,-.099,1.573)],[.014,.009,.001],'bone',8)
  if species in ('iron','forest','marine','mystic') and unit in ('lan','gua'):
   for j in range(11):
    x=(j-5)*.012
    tube([(x,-.078+abs(x)*.12,1.544),(x*.95,-.08+abs(x)*.12,1.515)], [.005,.002],'hair',5)
  if species in ('dwarf','giant'):
   beard='silverhair' if species=='giant' else ('blonde' if F=='durnhal' else 'hair')
   ell((0,-.061,1.529),(.087,.042,.072),beard,18,10)
   for j in range(13):
    x=(j-6)*.012
    tube(spline([(x,-.086,1.563),(x*1.02,-.10,1.52),(x*.78,-.088,1.47)]),[.009]*(7),'%s'%beard,6)
   if F=='durnhal':
    for j in range(3):
     tube([( .009*sin(k*2.3+j),-.091-.008*cos(k*2.3+j),1.50-k*.015) for k in range(8)],.006,beard,6)
    ell((0,-.09,1.393),(.014,.014,.011),'gold',10,6)
   if F=='khardun':
    for s in (-1,1):
     for j in range(3):
      pts=[(s*(.033+.009*sin(k*2.3+j)),-.089-.009*cos(k*2.3+j),1.52-k*.014) for k in range(7)]
      tube(pts,.006,beard,6)
     ring(1.437,s*.034,-.087,.013,.012,'gold',.003)
  if species not in ('dwarf','giant','troll'):
   scalp=[f for f in HEADF if (sum(HEADV[i][2] for i in f)/len(f))>1.664]
   add([(x*1.016,y*1.018,z+.0015) for x,y,z in HEADV],scalp,'silverhair' if species=='fairy' else 'hair')
  if species=='fairy':
   ell((0,.13,1.42),(.095,.055,.31),'silverhair',20,12)
   for j in range(13):
    x=(j-6)*.014
    tube(spline([(x,.07,1.67),(x*1.05,.17,1.49),(x*.95,.19,1.25),(x*.75,.20,1.13)]),.006,'silverhair')
  if species=='triton':
   for s in (-1,1):
    vs=[(s*.08,.02,1.62),(s*.16,.06,1.70),(s*.13,.06,1.59)]
    add(vs,[(0,1,2)],'skin');tube(vs,.004,'gold')
   add([(-.025,.0,1.71),(0,.05,1.79),(.025,.0,1.71)],[(0,1,2)],'skin')
 if unit in ('bal','lan','gua') and species not in ('fairy','troll','triton'):
  helmet(unit=='gua')
 elif species=='undead' and unit!='cle':helmet(unit=='gua')
 elif unit=='exp' or species in ('forest','elf','mystic'):
  hood('darkcloth' if species=='mystic' else 'cloth')
 if species=='giant':
  loft([(1.435,0,.005,.13,.10),(1.465,0,.005,.14,.105),(1.49,0,.005,.09,.08)],'fur',24,.12)
def arms(unit,parents,pivots):
 for s,side in [(-1,'der'),(1,'izq')]:
  sh=Vector((s*.205,0,1.367));el=Vector((s*.322,-.005,1.16));wr=Vector((s*.399,-.017,.972))
  upper='brazo_'+side;lower='antebrazo_'+side;palm='palma_'+side
  start(upper);parents[upper]='root';pivots[upper]=sh
  sleeve='skin' if species in ('troll','triton') else ('bone' if species=='undead' else ('mail' if unit in ('lan','gua') else 'cloth'))
  limb(sh,el,[(0,.077),(.16,.085),(.33,.08),(.52,.075),(.72,.07),(1,.06)],sleeve,.05)
  if unit in ('lan','bal','gua') and species not in ('troll','triton'):
   armor='steelF' if unit=='gua' or species=='fairy' else ('bronze' if species=='dwarf' else 'leather')
   axis=(el-sh).normalized();u=axis.cross(Vector((0,1,0))).normalized();v=axis.cross(u).normalized()
   rows=[]
   for t,r in [(-.22,.036),(-.10,.073),(.04,.099),(.23,.105),(.43,.095)]:
    c=sh+(el-sh)*t
    rows.append([tuple(c+r*(u*cos(q)+v*sin(q))) for q in [2*pi*j/20 for j in range(21)]])
   sheet(rows,armor);tube(rows[-1][:-1],.005,'gold',6,True)
   for t,r in [(.46,.089),(.60,.08)]:
    limb(sh,el,[(t,r),(t+.10,r-.006)],armor)
   for q in [2*pi*j/8 for j in range(8)]:
    p=sh+(el-sh)*.36+.099*(u*cos(q)+v*sin(q));ell(tuple(p),(.005,.005,.005),'gold',8,5)
  elif species not in ('troll','triton','undead'):
   limb(sh,el,[(-.14,.04),(0,.09),(.21,.097),(.43,.086)],'cloth',.04)
  start(lower);parents[lower]=upper;pivots[lower]=el
  limb(el,wr,[(0,.06),(.22,.064),(.58,.055),(1,.04)],sleeve,.05)
  if species not in ('troll','triton','undead'):
   armor='steelF' if unit=='gua' or species=='fairy' else 'leather'
   limb(el,wr,[(.15,.069),(.24,.071),(.71,.058),(.93,.049)],armor)
   for t,r in [(.20,.072),(.85,.052)]:
    limb(el,wr,[(t,r),(t+.035,r)],'gold' if unit=='gua' else 'hide')
   p=el.lerp(wr,.22);q=el.lerp(wr,.88)
   tube([(p.x,p.y-.071,p.z),(q.x,q.y-.052,q.z)],.0025,'hide')
  if species=='triton':
   for k in range(3):
    p=el.lerp(wr,.2+k*.24)
    add([(p.x,p.y,p.z),(p.x+s*.062,p.y+.01,p.z+.055),(p.x+s*.018,p.y,p.z-.028)],[(0,1,2)],'skin')
  start(palm);parents[palm]=lower;pivots[palm]=wr
  pc=Vector((s*.413,-.021,.925))
  handmat='bone' if species=='undead' else ('steelF' if unit=='gua' else ('leather' if unit in ('lan','cle') and species not in ('troll','triton') else 'skin'))
  ell(tuple(pc),(.038,.027,.056),handmat,14,8)
  for k,label in enumerate(('indice','medio','anular','meñique','pulgar')):
   finger='dedo_'+label+'_'+side;start(finger);parents[finger]=palm
   if k<4:
    a=Vector((s*(.387+k*.016),-.025,.896-.004*abs(1-k)))
    b=a+Vector((s*.003,-.008,-(.052-.005*abs(k-1))))
   else:a=Vector((s*.382,-.025,.938));b=Vector((s*.369,-.043,.905))
   pivots[finger]=a
   tube([tuple(a),tuple(a.lerp(b,.52)+Vector((0,-.003,0))),tuple(b)],[.0105,.0095,.0065],handmat,7)
def build(unit):
 global B
 B={}
 start('root');body(unit)
 if species=='fairy':wings()
 if unit=='arq':quiver()
 parents={};pivots={'root':Vector((0,0,0)),'cabeza':Vector((0,0,1.48))}
 start('cabeza');head(unit);parents['cabeza']='root'
 arms(unit,parents,pivots)
 if unit in ('lan','bal','gua'):
  start('escudo');shield(unit)
 # Convert normalized anatomy into faction proportions.
 width=1.28 if species in ('dwarf','troll') else (.87 if species in ('elf','fairy') else (1.09 if species=='giant' else 1))
 scale=H/(max(v[2] for v in HEADV)-.002)
 S=Matrix.Diagonal((scale*width,scale,scale,1))
 def T(v):return S@Vector(v)-Vector((0,0,.002*scale))
 if species in ('dwarf','troll'):
  # Broader, larger head, anchored at the crown.
  hb=B['cabeza']
  hb.v=[(x*1.15,y*1.10,1.75+(z-1.75)*1.18) for x,y,z in hb.v]
 objects={}
 specs={'fabric':(.87,0),'leather':(.72,0),'metal':(.43,.76),'gold':(.39,.72),
        'skin':(.73,0),'hair':(.81,0),'bone':(.76,0),'wing':(.29,.1),'mail':(.49,.75)}
 for kind,(rough,metal) in specs.items():
  if kind in mats:continue
  m=bpy.data.materials.new(kind);m.use_nodes=True
  nt=m.node_tree;p=nt.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
  vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='COLOR_0';nt.links.new(vc.outputs['Color'],p.inputs['Base Color'])
  if kind in ('fabric','leather','metal','gold','mail'):
   tex=nt.nodes.new('ShaderNodeTexImage');tex.image=MAIL if kind=='mail' else GRAIN
   normal=nt.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value={'fabric':.38,'leather':.32,'metal':.20,'gold':.15,'mail':.8}[kind]
   nt.links.new(tex.outputs['Color'],normal.inputs['Color']);nt.links.new(normal.outputs['Normal'],p.inputs['Normal'])
  if kind=='wing':
   nt.links.new(vc.outputs['Alpha'],p.inputs['Alpha']);m.surface_render_method='DITHERED'
  mats[kind]=m
 for name,b in B.items():
  full=F+'_'+unit
  if name=='escudo':
   obname=full+'_escudo';pivot=Vector((0,0,0));coords=[tuple(S@Vector(v)) for v in b.v]
  else:
   obname=full if name=='root' else full+'_'+name
   pivot=Vector((0,0,0)) if name=='root' else T(pivots[name])
   coords=[tuple(T(v)-pivot) for v in b.v]
  me=bpy.data.meshes.new(obname);me.from_pydata(coords,[],b.f);me.update()
  ob=bpy.data.objects.new(obname,me);bpy.context.collection.objects.link(ob)
  order=list(dict.fromkeys(b.k))
  for k in order:me.materials.append(mats[k])
  for p,k,sm in zip(me.polygons,b.k,b.s):p.material_index=order.index(k);p.use_smooth=sm
  uv=me.uv_layers.new(name='Surface UV')
  for poly in me.polygons:
   axis=max(range(3),key=lambda i:abs(poly.normal[i]))
   for li in poly.loop_indices:
    c=me.vertices[me.loops[li].vertex_index].co
    uu,vv=(c.y,c.z) if axis==0 else ((c.x,c.z) if axis==1 else (c.x,c.y))
    uv.data[li].uv=(uu/.18,vv/.18)
  ca=me.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
  ca.data.foreach_set('color',np.asarray(b.c,dtype=np.float32).ravel())
  me.color_attributes.active_color=ca
  if name!='escudo':ob.location=pivot
  else:ob.location=(.57*scale,0,1.0*scale)
  objects[name]=ob
 for name,parent in parents.items():
  ob=objects[name];ob.parent=objects[parent]
  ob.location=T(pivots[name])-(Vector((0,0,0)) if parent=='root' else T(pivots[parent]))
 for side,s in [('der',-1),('izq',1)]:
  ob=bpy.data.objects.new(F+'_'+unit+'_marker_'+side,None);bpy.context.collection.objects.link(ob)
  ob.empty_display_type='SPHERE';ob.empty_display_size=.012*scale
  ob.parent=objects['palma_'+side]
  ob.location=T((s*.413,-.021,.925))-T(pivots['palma_'+side])
  ob['palm_name']='mano_'+side
 # Decimate the root if necessary, retaining independently movable pieces.
 def triangles(ob):return sum(len(p.vertices)-2 for p in ob.data.polygons)
 total=sum(triangles(o) for n,o in objects.items() if n!='escudo')
 print('RAW',F,unit,total,'root',triangles(objects['root']),flush=True)
 if total>19500:
  ob=objects['root'];other=total-triangles(ob)
  bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
  tri=ob.modifiers.new('Triangles','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
  dec=ob.modifiers.new('Budget','DECIMATE');dec.ratio=max(.05,(19500-other)/triangles(ob))
  bpy.ops.object.modifier_apply(modifier=dec.name)
 total=sum(triangles(o) for n,o in objects.items() if n!='escudo')
 print('UNIT',F,unit,total,flush=True)
 assert total<20000,(unit,total)
 return objects['root'],objects.get('escudo')
# A small, seamless normal tile adds surface grain; all color stays in COLOR_0.
N=256
rr=np.random.default_rng(11)
h=rr.random((N,N)).astype(np.float32)
for _ in range(3):h=(h+np.roll(h,1,0)+np.roll(h,-1,0)+np.roll(h,1,1)+np.roll(h,-1,1))/5
yy,xx=np.mgrid[0:N,0:N]
h=h+.018*np.sin(xx*pi/2)*np.sin(yy*pi/2)
dx=(np.roll(h,-1,1)-np.roll(h,1,1))*2;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*2
norm=np.sqrt(1+dx*dx+dy*dy)
pix=np.stack((.5-dx/norm*.5,.5-dy/norm*.5,.5+.5/norm,np.ones_like(h)),axis=-1).astype(np.float32)
GRAIN=bpy.data.images.new('Grano superficial',width=N,height=N,alpha=True)
GRAIN.colorspace_settings.name='Non-Color';GRAIN.pixels.foreach_set(pix.ravel());GRAIN.pack()
# Interlocking ring relief for the bronze mail.
u=xx/N*10;v=yy/N*14;hh=np.zeros((N,N),np.float32)
for row in (-1,0,1):
 ri=np.floor(v)+row;dx=(u-(ri%2)*.5+.5)%1-.5;dy=v-(ri+.5)
 dist=np.sqrt(((dx+.16*dy*((ri%2)*2-1))/.46)**2+(dy/.58)**2)
 hh=np.maximum(hh,np.exp(-((dist-.78)/.18)**2))
dx=(np.roll(hh,-1,1)-np.roll(hh,1,1))*1.8;dy=(np.roll(hh,-1,0)-np.roll(hh,1,0))*1.8
nn=np.sqrt(1+dx*dx+dy*dy)
MAIL=bpy.data.images.new('Relieve de malla',width=N,height=N,alpha=True)
MAIL.colorspace_settings.name='Non-Color'
MAIL.pixels.foreach_set(np.stack((.5-dx/nn*.5,.5-dy/nn*.5,.5+.5/nn,np.ones_like(hh)),axis=-1).astype(np.float32).ravel());MAIL.pack()
mats={}
units={}
for unit in ('lan','arq','bal','gua','cle','exp'):units[unit]=build(unit)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=dest,export_format='GLB',export_yup=True,
 export_draco_mesh_compression_enable=False,export_animations=False)
# glTF permits duplicate node names. Blender's scene-wide unique names are
# replaced by the requested per-figure palm names in the exported JSON.
def fix_markers(path):
 data=open(path,'rb').read();magic,version,total=struct.unpack_from('<4sII',data,0)
 n,typ=struct.unpack_from('<II',data,12);j=json.loads(data[20:20+n])
 for node in j['nodes']:
  name=node.get('name','')
  if '_marker_' in name:node['name']='mano_'+name.rsplit('_',1)[-1]
 raw=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode()
 raw+=b' '*((-len(raw))%4);tail=data[20+n:]
 out=struct.pack('<4sII',magic,version,12+8+len(raw)+len(tail))+struct.pack('<II',len(raw),typ)+raw+tail
 open(path,'wb').write(out)
fix_markers(dest)
if renderdir:
 os.makedirs(renderdir,exist_ok=True)
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
 scene.render.resolution_x=2400;scene.render.resolution_y=800;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG';scene.render.image_settings.compression=35
 scene.world.color=(.14,.14,.14);scene.view_settings.view_transform='AgX'
 sc=H/1.75
 def light(loc,power,color,size,target):
  d=bpy.data.lights.new('Studio','AREA');d.energy=power*sc*sc;d.color=color;d.shape='DISK';d.size=size*sc
  o=bpy.data.objects.new('Studio',d);bpy.context.collection.objects.link(o);o.location=Vector(loc)*sc
  o.rotation_euler=(Vector(target)*sc-o.location).to_track_quat('-Z','Y').to_euler()
 light((-3,-5,7),1800,(1,.84,.67),7,(0,0,1))
 light((4,-3,5),1200,(.66,.79,1),6,(0,0,1))
 light((1,4,6),1800,(.75,.85,1),5,(0,0,1))
 camdata=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',camdata)
 bpy.context.collection.objects.link(cam);scene.camera=cam;camdata.type='ORTHO';camdata.ortho_scale=10.0*sc
 cam.location=(.15*sc,-22*sc,1.36*sc)
 cam.rotation_euler=(Vector((.15*sc,0,.96*sc))-cam.location).to_track_quat('-Z','Y').to_euler()
 # Renders arrange the six independent roots side by side for inspection.
 for label,ang in [('frente',0),('costado',pi/2),('atras',pi),('tres_cuartos',pi/4)]:
  for i,unit in enumerate(('lan','arq','bal','gua','cle','exp')):
   root,sh=units[unit];x=(i-2.5)*1.55*sc
   root.location=(x,0,0);root.rotation_euler=(0,0,ang)
   if sh:
    if unit=='bal':
     off=Vector((0,.23,1.04))*sc;rot=pi
    else:
     off=Vector((.56,0,1.0))*sc;rot=0
    R=Matrix.Rotation(ang,3,'Z')
    sh.location=Vector((x,0,0))+R@off;sh.rotation_euler=(0,0,ang+rot)
  scene.render.filepath=os.path.join(renderdir,F+'_'+label+'.png')
  bpy.ops.render.render(write_still=True)
