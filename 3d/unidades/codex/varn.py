"""Valdmora · unidades a pie. Blender 4.2+.
Run: blender -b -P FACCTION.py -- /path/to/FACCTION.glb [--renders /path/to/renders]
All figures stand at their own origin. Shields are independent root objects.
The GLB names of the palm empties are intentionally repeated for each figure.
"""
import bpy, math, random, os, sys, base64, zlib, json, struct
from mathutils import Vector, Matrix, noise
from math import sin,cos,pi,sqrt
import numpy as np
F='varn'
HEAD='c-oYmZMO8ft(+(H`YiFA8jDwcdj3;LJq3{J<JdQeSK@0QZ*{9B5(ElWg@69@pZ|FNdRm>O_wl?>S$(eYhky7!WAAsBchx?}sDH{|<87rpW0tm_-QW4Y{`m6V=i7SerItNst<%@<)kYt)l{NKmZ}au~r}gP?Yh})HE+4P1(Py_c>XR4G=N;=EPa932*tvMWbIm>G`}SGibMY*@zGDvEqkch)tNYSrqwDr-sqgmHyVqG;)wjH(tb6P2owfL5hVCnVy8dH(+T3fGN1qYb*HUV4W$0P$o|m`r>Wk)jO5bhiN5ti?{&GCKKJ{7SoxZ%3celoq;vt;t^}~Bv`Z9fIt1B;`RrlT2nx&Muy0u*vkFK=(?7X@TefZYnEP5<^uKe-(^{c+Ra;{xl+<Y&ybK_;bt(LsL=t=4|>W991NHZ_jOVBeOLl0}#x#H_r>vgqPFTd9F-l{%P-(3nXX0&#0e(0C<UG!Aq%k|;o(IZ-==|k^#uR2OuTYp>infcoHDo^V?3cZ8;?YnfAUDb`veb$`bffhtv&v^7wbzR;(ccnYpT6_KVn%z@RLErG`k?J>{>vcn|YweY-m9o#*&)%O>w?627SFAcMO#RinChw!(HOpG;S{vFNdVX<v)BDj1ex6$O{e{c5g!cQ+_nG?CaW2;yT#r`0?z`1d^Kw0rspnj@khCuR?AGjhm-=$8=4YIn*K=oM?7j6;YRk*DVHeM-zxu-R`f|OOXX!z{MNg~W->(1Mw6yh`svdaHuisT~uW3=dOUuDOUQwWGS8q0Uzx!PaT&q_5OTShBA%DCUN7Kgc`fUAsy!k%$-n8gvySx3>dmry=L>m3BxVS!Sx%%i2^*D3GwwD*A?Y&mJS9ks4s%_1xN04{^3_a&ZpYnFy#E2!UEuqcAE1%=;x7GHuc<j$?JjSzM^)hs=Hi_O#+`3-EX0Ix|^!E!@t@o|H(e#7%33Nlt@*z~|)_RXXIjVNRqaaol8g97IGaq_9TmMNLXP-c;prVKVylmW-U#}216*%kWx!gss$E2mef>11aPrT4loZ4}UdRl@d0_{uq)B0R`gC}5UWh+**VIKwjC%5dY|E@(iv~RU#TR9J3_cOJ|YQHbOut4;wrL|Y<eC6eOY#bGJYa`ECH`*~pTdQk-E579AS}WQ|<53`0NYMWt*X#8vz)bBi1+%B-p4ZbEIwi`y;Y#5|JCs1CoujxKM}-!=B7nZCaxTQGR}9nnq35$%x#w~RCT$O5hgNgm{qDL0Jy*Rwt&E8D3Kx$;`cM?^ygRP0dMA2OEG+GtH=<?HpJ^dZZobYZk12&?_B%g;bzA?cMISZ&%5+zK{Ocdjj?0T)8fS0Oy+1ADjiTbzGto5)J^AhW-`n8q(fZO}uKDG&48FcJ{f^vn+Ll^m`Zs+--}js%+`TN(T}Q8H-B*V&ZDXRbAD!0a<b-{EH00&OFOAbgt1LtH>U!Ne4fMx~;TdZ6oz?qRk@-De&a<g|Y9|!7cWzp}B<)QS1O>b@Tf8_eobj;mwAH>-O50fbd+YSnx5ni!xyY+@MN3kv*1uiHRv{+oJG6K1dsj$pI^(p(b)G3g<->C*&_B^>J7@7ZH?<CR@bI4WP`qpBUzM{+zgqu`?rQ1Xz3~AA!H2N1hQ8L<FKyw%kJn+``dxThVT~ZAf3C=r3(tqCmXF?{&h8oMRb$~P3~IGK?Y=yny;_azdz~vMXl%tDU8|SLBGBcN*Q_&I&*}H_@o=Q+^w<QK%usX|ZhiOG!yWC7tE)}`trI;)9WQswcO3wF2YR&HqAk`fPrv95Ye{S(Z_9|OKOx*GwAU}e(iyE6+SzAB>P+wSmkMQCIm#yc>+gRno1K)XeHm6!{-|$J`cp_FPRP=4*0az%(if~q50`cl=~3sny(^!H%qhtu<%~MHsosNLvChe^q{vHO;eo(5h`ajp^YjK=t0)oDo$AnvwY!w@=qOrFsq*LRo*D;?UZ7s?w{x_QwLi!!bPUJk%7eNV>Cn#ALyLp{ZKP&;-b!TKd3VZWm8j@RX_LJq6|wRrF+$6P=d82Zcdv8Pc|jpp`2xN+yn-EPwW52?>xt7%If)L;x?<(CL>2LsH|cSF>8+9s6$g5pMC4p~g^i$Z*IB6J!0%2;pz>v{Bt05Mt@G`A;^g@{1tw)hUateB=}~fmC{HMU_xc<CDrK3QBQLL45~E-D?(uN0t<0`<)+w#fJJrFoM&v1+aco7s%yu&k0{WxSvK^LstXwTxf`oqAQdv>s$5)bnMe*Hra*XfW70dL@_2K#f^?dtQZnW9TtfvUs94dN5+RutJKCIVY+M7)Y#G|)ImGQ5ClqVj(e)D3T=m+d~Y(G9NQr@N3lmgV3-jhWu-B$!t9+x|BY8@z&HsuS-+?Fp_4yS#hU+SXgW_b$a3Xh8Wto<yF7I~oljo_o5>z%KK=R}j+DK|mZM$$T`0McR`QJd&{^guW-bYf{0<lXD>=}8ej$4xR>O+{~A0ix*-PmakhP#N<Ol8e8+arElnS{zz8YH1<qmrqu3%U7@0p!CeQt9KXAPJ2c>hKx$t$}KOnuk|=}kNN?sJ8HZ;A9hU#5>L4eU#^3i2(G{46god%k&zQnYf4#Mu3N$ix#Qpmw;5M&DmDFBofzl4S@+u9`a>NZ4@X??I(@!Yac4<rsm1k+3`cjv)9W|O)Ta_O_(uJd`0c8$^~Myz2g{VJ^&k~VsYz8x-fEmZt*=-8rFE|`l>v8BWllo0Ub8oyqKY0PMUYaOevb>C4N55W&y;DYo`@$$!o~|>r{=2B_E!ki=8VGXq)Dm>BlXqlyBRjwtrm_Vy*@!d*4HbqZ;F{5>dL%s%uoc>E>kqu*X?}q`boOcMhsQ#aBVX=6)DH{u?n5%*-gT){!OnJh$3T_UW4A}LpG~iFW$UvjuM+SzV4=(97g~edbk7?Urpd=zbIAE^5dSo=~y~CZgdCAEb@9ze?6&9(3>+)OQi`a;<Th$pl``_M`@voSod}_6(A2qkx90=M(j9kKD`P(POW>=7Xl980*UJepjkJ~&`%^k-d;el<FwnFD>JPJm1U9O`rK7u)yD4kq|)LdAm|8GiK5q>2`YF?Bgfa~R3wfxOY4HVx9iZmd4jg^!x_X`scbc_)(Ug+t{<k*;CokHt~X2Y)|qjU2o5MMQDtH;m_j|7y<V9fiK+?ZaE|nVR2091s{WRR`jQ45P@GL_`Q(n(yV%B!RGHU!bV?&s&^OYz@08a=(;21!qO?K@NNyUcd#w<i|4KGWz(8H+o+4;xMSX?cqk?ad4Jx+i)?(Kb@Q%io)ybldh=)h@z#1o&zBw)_{9w1~f715K%0_p^15pX1g|C<A>y_H+l;fb%iR0hj$+Gm)!6B&Z%PlWR1s}yb)(TaUKcKNPL8!D7Z<_Y7=2iQFhA9cvGj90_%Iow>SrXnhgBn%AR*|a`dG7<L1da-@N5z<nPr+ITg_gdy(}*8HzNJmCq;QcNasB(3ay&p2ooysZ`{vksS)fQ%joJqB1iOL@fYodiDfO!@fur;*wPAF|zbDC89i^AczS1k=dJZOqZ4$S)ocfCJ`cg$x3qP5vaJl|eTU2X}<ieM0XDM<5EGSHVwWW@9g?63dFLhfkf8CEFJGFGr%Gf9&Ns@Nx`;%pl>WW({L)$ZV4@;6K{gBo@zMOTVeOD+A+m|FOg`o&h_Rc5FvwgG^3%hp`>0<e-{^=x@D%Q*MRVa(K00zKG{^s8AI-A&~jWfk(hJrxd<b7nL7Yx%a>aDX=ltELc<;&+F?3H++qsTeBmZ`o$fkaPZK0gPhBCukgvYY`<mfx@CK;o!)ql9hx1C+HY`c=vV@MV2K{|k^-JA(UET=^CcS)=lnrmf8}6)#`Kz{@t(m+l)q6uk6Ise6@^l=Jkv%U*?}O+?PP+dxnBE62qZiXl@fc8*Cc^Gx%U>S#@qQ?+_tp7zHBP^`E(?%Hu(<|V0o`sw-O^(ys-l^s<+HeMbXnKqsZU*5|Xdp1~D1H({AJuAQSeL$O98-YQ01x%w)is?EczVcMtvGZuDELu5Be*)Ml*#JuQv(w{c?-b&ZvmKpdb;iosBv$jMI$nT8F9oiGYWMf+?9-iUo3MxPky+!*2gNm*T2^?RcL2PNt+`#}=rKJ2l3Fa~9-1TspbHOWG|=EllX-jkXrOH`-G{tg>4(dPa&znj&ZH=zq^{?+&R!G&`5#6Um#R~!qV<-Pe2xzR2jEg9(c9N1IA5*XRm{@%R00xcB&nPZT}n1RteYZ(w!O+A27Qe^&euP5T&QC~S$#Qa-oyE;EcG7vN*T2ZDe?4N^bvV=B?bVxQz!U`Pfqknj{>mhV#q2iqD_(rLcj`d9O62|fiwKu7o~_wDW&ZFdu=>(T0uHaz_a%O1F5L}?00v0GKj|m0A_<h-A%s$nw4DWd1!^SeLxjeYEIj=%X8Ui3BMn#@>NH=UXOHwdanZuH4@BMkxZ#~H!PxOMD<Q6=f!->Mk`$LHBRl!mh{6p{u?Q&4j=D21q7`Jo#gbb%KiBjlurSTw6vb;O2HP?n0@->qE|pvAXr)m$}GP22T8)B@KkQwd%_X~K%lpmhRGXnqV8UAkM5jeVEJl8N^sg0gdYWv>|ZocqT<F;zI`wm5Mt7nd-KW=bzqW3E+EBIT9QsHG}83jJ>I<m0Bway<$Nx0WbX8nbl}}(tD{%@L%&gfyaU2lI-}qK()Y3+@2;VDxCwcb1E=}1h`^m=MaOk6oI(vusjLOHE(i{Eqqkq!wd2G~YV?;Jgw8-DsuiS|qlV=$-y3fgl2&mb<b2DcUKN}!r%|Fsnb%K+0Z^Ak8Fs(_F)FTON-MowEEddLN9_XO)ve{W9VCI3oa4Uw2k@T_t>f9KW<AHHfo(ndMOhX%K$Ts|xb*<|fY)tMg0prdU$20hKY-%f@L#9H8PA`(OACRH=QAQ#q<Won9~5=<!Mc8)T#Z6%@x<t{#sgHC2)t(3+j;|s*Ov8(*R+D(ya9b3$4;YSX#powB)MXmzr}fR0$&XO(n~sMwvPI0OzPqEa_CxA3oakt^|c{55a?DEK-rtDf&D3q?d10>Ist}6wqH0X+)o=skG8V+$$Im|t~x^$CjdWnoW<s8bhEU*z%lk+L4)p<;-lVT1q;mYryV@$c2zA)-+t%w6_B+`^sk%l&~@7&%6gCVa`O2R_y(D{?j*L~LvU660cjrJ2hde#1r>t#NjS74bdbNK-~?aazSlho9cS?ECD3Q5DATd$yGU40J7sg0@wixiBtE)yxh!}Bma2bk3TPc~q=Y(G_SehMPj!{wLBrzU(wR&!ecYbo`<JdKOV$&p0E_iY7$%Uak!4VRU#;k)Q<c^V{n)#I--ob6Px57d-d;$dyHh~!^V=ztUb0sZ{CQG+3J9G=N()tqZT4z>02rY5kKUf%Nybjy&Ze750x*9QE}i<Id%ESF_pkavAFLmywc4T~p<goeMcUVkvhKt`ou?E0R4Z}=LMCTHJCaYM)et97p?OB*mP2lT$3Cc3qXD8YaaxdM#H8`s{UuYDNi&*0J1F->lvO!sHG-3BS-z{EAFubq52wGHTUS5S-vHTT<ilHFeUqLF#eU0`%O@$CRD%*LH=f>3r@274?VdZ;FnYA)SMnWbM(PJ}`cd%JICS~n2gO_aup!DudU9I*dUfY=@Y?~l!;Xx6Nw@u&m7sO|ZF^;?8~k#S;$-tx3j`R64lrGx`04cfX`oh;^`9b%9FJs{RoCCd7$}DHkSJ81D6&A;6%|1J-&<tRM$oc=vBA>M-mP9hXDcY7B}bWg=7Mbv+FD=lmxPH{5hpeP%eU^yVSon78gt!qnsvx2dJBon<=yIKK5oemiiU`B`cIG399p^Gt7`5FLsX#GeFzd@I-nuCA`%=RF#29#WM5HKVIKIgHqfTiv{US9P<kGC8&OoeL>+}K<vc$bg6@g*j`sg5Nif*@=bYz@#}>b|4L($lW6?CaXwo8QBO<e{GC@%Z3Ia?t*DuTXx=m)%&5}EO;T`q>uppVhd)n06oyv%H8p8naqcbX~?*`ys^@|S^#DKC=ufHd^<fZ2Z#$IXZ2Np&Xl}0gv_y-KAfK-oxw{dEc#;RE$i|xt0`l0Mx6e+rguig1@YUxzc$yMP+WIYEkqV1qf+Bp#8+3Ud66Er9g$>I8|fm%6j80@Tn{o}^RLTG9ng#?ATg9V&UWvG(uLvWQr>E2b<Kd0OK((l!>Z7$-X6rYsv58;w3?AAnl`vUgZFi!%$rI7)sx*U#5lvLB*U(Vle;fx6tjo#em7_Zr`E3kwJ2{aA;+vzyLqtHswd2wN|Men_XB?1t<XW7DRAYFFgj#sY$O6P(+^1YY)Ghe=?)3!MsvpR^ZS~X6(BQ*dr(lHH(t6m_cbfO8sKH1@Os5L(6C-04v)t7^_farDu72ms8p`Z-`DG8YN1Q|dq8d9XTvFjDDsBPVsi(c`K5g=_ZVTQWGEuH~b_d*fdg&y#&16X<VPxS&RT9b{V52ZNNcj-F=HKhik=L{F%W52;h+hl?Szn=X;fK7)l5`q%fS3m%MGicaz%Wu~DW}Pj-tfb>CZQD)?^O#WBoykCv;W!~>{<^DF9Pk{0cROL}BQE;H*Xkfp8!}gvrj%)bpEoA!$?`YF0P%Z!Ep$!{NUT%JD200ffytcO?KaRZ;80-Uu-@`|C{C~i^$$sg`~v`;fjW8?QtdBl0;ngDwe%Ejhmq!Xqm>Mw>d8u=10`wkk%z23e_pqn;~WX3#m?G0={D5}MaTXC13jh<@C8tG($0q_545Mjes0lT0I1^VFDfv;pj<dJ^k`KYa1v%y3lv@fg)_Lv@dp|Mhk(GOjPk|>D4K<;nfx%hjzi0zJwqoQ2r_bJ`l~%V*%vM-a7*BL>2U5zJJUMR@!NqM$%Z4QJyg7I;lP0XX|5>HR4|D~26k?L6t|@&i=#$=gKk7+`Mf_xV}-ssX;-}@srmh&rUmM(4*J+Cio<-o;?S2f7Pc@2ANAZ+DYs724VMkDMp3=O8uX#Y9~7gR`q69rylbsM-ZgKJI?Z2KXt9IO!vei6L?}t1R{Ce0BJr?EfdGuaUTI_aWkWmy1JO<!m+93ADoO}JQ=bHcAGkv#c~0wekUI>~gzVL!;=M0R$KeLfr&fJO@)JA#=EAu^=PuYzBu-lD-mu@ctS}M$uL9>Q?w+HUAWY|J1|CZ?2mghFb=`FiRs*G%#s??h`SF9iSCtLvz3<)da3kk8XXYlU4ZQ22=g4B}dAahQhtrd1nw<<@LM6-CK;&O_408-VG1XWf*+blhp{vn=$Isp%G8>hord+yF1)6vazE@D_aUTB5KWwnIw2I;b=%qzTP<u2p3dr8#rO+^Z6^s;DA_E$nO2APK0{0VZjbe(;s$<cl>a*1Na{dKtRpD_*7}kNsp*Lt%&TqAuX*Y<VExX<1NGe<uR%t**MFK?6r#YBE>jUCm2;IcsaezEl@B?Tz$<SI7$Opf*v%fg8Ze;P%pzmswESasrq!|=xTJq#@BQjmu;KZt`g?BR+v#7KUC|?yf^7^-XxoIUrSc%2TGpR%cC~fx;tSrn82at3(zhBpIJ((o&BqJMKU>z?nvFO{YUhIwDdr4L!fT!0#IdGlhJbf~rhi>}%*lCKVFZ*(tRub9X1J~-&mv<wg@%q4-jr<#=>R;nnr@Zw8L?Ot#`BEz{Vbgk4ILqE66))@u5?jMrL?oRGu*l(J-o?h@@xs#7YS(`l+53edL&|@d)P@Upal;%uFn+&j(9oQ<{+A+7lo|_um(~K1;!PrGqp?sYcRX^pKvd!R=}pu74=#2Epm^c_z)rZKPD{b>5BRMImPJwK57l0NO^-MzKF?o!p0IRrbd|m2aq!_*R+Ye+Y|{-INNwZ$r_$1n|D_CQuP@m1TKx~TMXVm}64>B|SvffaOM`-G{^3sx0sxwSRp?wgaL)B3@>mdFScfB{#pbA}pv><_Q7b$Fcv5ssGF)lrG+sY@jkA4b=a%GQQz5O7Yoqhi6iYf*TK4mN00CQz{h@bR;tj&^)m@?=d2Sbm3;nV<@n+I1;djTsHc`C2{soo1o}kP+_$nrP77xHt;mj@h4k!%bL!0{|k;s;4;rocYxs75VVWtefhinG8M?nA09n@A6QdJD-kbw1@#@9gA@zCH@x{;kf0bUA?3_50d5!nP=?!Lo2p`^VPGY2Dem_D^7rv4b6po6P)giI})Ni=Cm5FoREnCR<X#xPu##22UR$^l6qVUlMUdLf(v+bBdoU+wddv(k2f$C-62>|O0*4r+s%J%563VN#coV&8={Tr-y$Ic0tTM6m@lGbyS9*458}yG*M>cm3VLT;6n4i^v1=19B~sd4ios`2{<N2l+Q)16#zqfpTL;BUpdMk1#SujyocC*n7JoHhy%-Pr7*)JB&H~fSy_=&OkH|K#0hkvL#4Qn~VU+_pT)52C?&$74$<|eCP`C%U&c&J)eOd#_LC>DBFLI-Un)>&t9lBGwN0S2}Kw@3+;z5_|UxGK*S~hCREYc&@ARc6iS*MKNxbjQq%EKli5<r=O&f-ICviPNcICn3@+ATi;@B+EV<EPnswM@0E$p}cb?o3gBQg$#JDko;An<BSc$&9T&kB78SPG*1})VH6B5YMYSX5LWZ}yR1`QyXUfQ{LXhLw;c_;mp>hy+bFHbsaAV8rdv1|=6jq~r9^-wKx(2ji%P(#(7iWlB%1Wwf=2zaWyhWGmAmkL~O@c%HYS*|8SQAtEeV5ZeWuk?p7<P|}#Pe@LTsYU4yL*NMv-<ty9Q5od;8x%;Fhn{$WQ4#r|k`=<1iDow;9t2@vLOsTQ7~r}a5H=GHyAKWnN_)_cLALf~^8+N8@(1lf%Usg3rw~Q->=yFz6RF!&xc>Nj<kIl|&}g)CK5?H8Pday!yiZ}^jH@7?x@(M_q*LAyKC+Tgx<R*3AF66vK_J4~cnuEfkVbEC^@VznU?eoWY98;9bzgJPX${Yv&yM_0E0#YzUr!NAFPPP<H13bLIGv(e07~Fymu#{(R4t3$^>O#1$`Rw-@Tu#BL^=RqeA=g!lX1LrByElcHw(`P=%RRh+Ln5C0VGFwpxHhEkmL3tnbWC2X!ofrn{(SukpMswLDJWEutPo8z$c(6!m;b-klo8+tv0ir+JQGz64Kr0E=-|IIBY>JdTG{uyd-3Y56uGYM!kgi`J|~JBZv}EiTdkxOb|w>yW3rOy+;uOe-L6oriRYfNFzJtalE`u4o?`O`F}I}*Qq&OdE!f+%JfJhw<c++BYywG18^+Sw!Mp|0zuPwfcH{Ue9-{E`Nzn$z&c`|R@b83O8>MQ#cDqCT?+r%|2W$)K=(ocq~@;|3D>nt;po0Szx0P7Uf_oMV!ur8KtEpl)DORLHUMqV4!le6@oDO|l2-d41Aa5A8rql7iB1odr6Ge4+5_99uC75co`3wiA$~5pij{t3bg6V9oosYBACQS;!7G&0T)WJdXHl=%Iykj+(@_z@-*590=V6EwpJ1KQB}(C*w$j7vL5dnZDw^}GBDiPwT6e)zDRdN<zVU7zzk&4ySQ{~!U7)R6h*zK5<%OY#P#Hv_{s}_0b$QenT6$3mSSCF}9q@@8+0I0;4pXH2ea$CMe%LI?wPLlh0O+ZrtNApg1zo{}4Mjojho%L&0a-{EAblmH#QI4B<z1?c#tz6eszW^#U%W^$c-_s&Z){XmG!V)4_CF?)PH6rq=@5XV<HQ7OVLR&oaiT<POV3(c1vH|yj{!Cu&Q<AX4Y5spxi=pyQ_k)P(UnCGyNMXGTtHH$E1g$zODyZ|CtG9l&>-cFD5DDICXgI#68-p8=nS_$U8U0V(aoLfr`dqbTI?Qa$gr5`ML#%{yPOrHUySfU<pVs2c;^l|4Y9c~$S8l%gd$Y`d;L!X-VYw3G29ui8441f2;8@j$Z)KJotV#8zkSkwfi5eKnrj?qN}C*j<xLKtZNa0ww+-ulpw*%X^lihmf~5xSPlvz?d4>g}z*OT(F}2XLKHL-xS#-D9CXGzeaD4Es3-x4ksJyus4+j1WvHfJZDgw1}jI#4gLe#b3$tuf5uylX+0zZNnp!iPV{U-$7FI`<70{cCkSYUHnc~%u&d~m_&;YDbr(zx(XCq)5ufoai4aGkX*Hhq`{?spLb#F9}olNePW>Xlp_)UufX6$#BU`-!|y*PKT;<JnCbABY-!?>mAHI`Ib%u3vbkP1+zz{jf#*h=ScRP%X#!^7v;9s?Pw!D1WWT=@5lHDe}(DFLv7-(G2|4NTM<5C@+BGZt}EXO3;toh)=vS!7IJIz_(~|c!9kH3OWqvYW7c-$vt{aydh!mmw_Vjkj>Zl`Qz?0@I|0x&bNQYB&9{U`|eMM&C$mB)7?UgyZ{wOWX>;2Td(|=R)}fEV6^vef<ua!U!^dTyFbyMSJ3XDJ)J5q5SL|f?rSpVeJp^jh=9Qipn^rHwCGsJH0WAX>J55`-tu;;bSrhjFuHscE>9lmAkB0^3!IuB1zvMc11%@e+NZrYFr}y5-8@QUwnt90!9gRRn5NW|r_Or2`apPOkC5Dz7NoicZRiW6hdOHnPhHO)ruB=s^^-FqWSE=$99>tITp(%#U6yKLDB#hZg+c|(M@RMd<eJ{iw4SBoj&a;J^pKD;Z3G~Jt;0-ZgP^)8*R%m`DC%nCA?@hLVdie1&VYac6q%g~rb=7s@;}f@so+Bm4Amq%>x<tFd|jw;EC>Xiam{82kGt>nwU0pvy_zh!8i`WH5`a|x$)E>;1I`Yl$o*|6h~MVD0^;PaFIGKla#7b&hq=@dr=myxJTH*aJ0seZJqdL-H|rjF^;oS$QwPNW+sPca^Yr-9Y(*qBw2cy+Sdr2pW^GZh8nb>vuD@^0p4R1ZCebh$UiK9|-3wUGqe>wzr}J`Q`)heIabnSPLwf=|;*<^w@t_agkx`crvLe1V#juvIgzP2^DTt%Li-WGFcE4F-8|MW$S8*%M)X=Yt>XykDOSrt@Ct3ru?Q|T^aBV<T0eGUNyg!?j1_iTNcwl>v*s*%DwYon>lQ_Q|VM8abC<<JNc4Hlbv%+IKpO2eGPVRQlq@VLfEA6G8Qf9c}PkwB{PO~03)Mu@)f8pfvEUb8sRj17YBjQ11-Y%g6Q8WFlmxki1QNs=E6A?!tlzbu;U+A1$_V|DB?M-iO(jl*KPyX0BfIVn>J{e<L%<%P!?Ns*Pi+d5ND}IuwDA4%FBU1pyEp&6D7YE?A%nl+1f5t-kdD`n>;7Zi})%<KKXL`&lkbRhAdY@FA(6ADXqn_8hKwJR==d_N$tW*X&(|bEEupvm57b(FFb-1HYSfadNEz&ZWhtvzu6H*Wb$E}%`@LPC89VUjno0Ya^EV*Je7wnkvhUi_Z9wG~rn!94?{TW0WkQ}4>+1MbND7HXRte}Kvk8b8~Flsa1nY58liR|R11%x=rYN(m2U1|brckyNT1m{q^5H-*}+i^MM?1l&n#!o0;t0VS=hWC-`A=c4LEjGGn4iU<^eXMQBV9gOi#RF*(;v^ur3-u_crWX&LOF{3Ag$jAq9ai3>Ghu$oMuG$GRzIjEx}FQq7)6oTq)sRh@WcEH*{QY@bT>4J^Jd|kiUDc_cfjw9CO0Jr1q?8RHMiX*8cNm`3ZhJ_sB4Vd4!4dXXQz18kAdJnE~?SZ_^>wLNag8wM8^p%QPptdaNQzcNTy1N@1B|g-z-b9GWQ1JF;uZ3Ifb&?#!K{)$P6w$O%JLY)6u?Uog^p$*Mc&HFHMc=_V4GwM#6R_vYQ;QSR<%BI*yTUS^}jo+-^T9tghfNLHN01CH?Qk*>8o<le%oMCI6y^u6(X|cH7N)q9kDISz)%5Fy#b0k3{HuG)pnTfzcE%3Pl1WM)*nPRz3cDU?z&>5!rWtcf9*X3g@dy+Ccbd3x4I6!FQg>i_OIhKt(af?*pp`>IMIHrO7}{kZ+&+;%R7g2Qz@4IK>Dk`Xg;PUOaSqZxA#jAUYJzpAkqyB<gI9#h(O_g4EctTc5I`R4n{cUQWoY`d@rHrxjKE{xou0wGeVq{};Mi-r8=Xk-h1!=Y4audN9CH@Lg1}S+WsDu-(`eK8)C50|G3JBb|iz{0H@;wSw=!u`UXxf>rD^TBGjq2AUi@1f%oyXj*7_@u#=T%5nWVCBU^M9({NJhBfx1s3$LXlU>Ju4Z=R?T#Z6#nWGvVLdsP*jXaoJvehW5@d=>C>s&0lO8AsvKo-U7wCE8P$>*T543Go%w_slSYI^H{OdVEenpn_+Mkug}jd#&3o@6EO+;sW=glY}Qi{=dUobYd<Tlo0CCW5k?cC83lW<X_g9d_{>+i(M`#ajo^qF;`u%l&pxCWF-bqTkirVdZGJBdySsBQV{@u#q5q(7$ChZc|a!r*#m>n>QQ@Ks2{ehe0?uL#m$=@^On1I;r)Mhe+go)sT1Uy@oD&;t;TmHp4snDzy?{zeokL^|0dAZK(evPO}Y`_L}pw+ow<?wO_P8p}WmY`z&r-5LhB<1TjYB*pQWf@;HuCbS5yq*YPnRk!(BUGdvUDIRuLrM1TJjnH7!%K2wmWC~=(wz^6lUN9`4nVqzme=e&}-ed4&~+oA`l{3g!`i-<70g6g&X-j=bQ=Wxb8Ko8i2ztRHlJr|w5#|lwsg}?;JWt$cKet1|l=Zj*i(42JwfwkgBo}vXYqe9doM}_0_zW&e|Dh+#DD8P0}9BU*<l)N~nbtjBKoda;$Du_#F=|SeO`2;Cz*5>|)Bw24VQ64jq%*AWt(*fgWqfKE|;Yb`3&k~b=H;w2hj_G^aE2u&;y$>BOicwRF;~n`XOR74{L%8jYioq2BeZzdaKfOecSMM0nMPy#v`~zwhg~#%QMc3oX9#z?A`q7Z-yn{}v8862eZrQ2E)QW&Kz>w*C<Nfdf=FMgj@QmoHCSSgq=)qsUi6joQs?1av>ub{>U>zL6c1cX58W)sUQ9kww3p~y84fv7^ocwFkfUs?p)HS^mAkh{$XcL&AM^z6{K%E%K*G+gg;0M$ete)~<A`8L?jTA1e6e;|{LY7jU@@W~(dsM31fdEDtJn4HLg!mW}mh=xDrhfK+Q?$^To8aS=7&UuD+jdEW03fvZ?F4)3+=8c2{m6QVhG+xQz)RN!jziE3P&p!9Vv(5fsI~=sxl0bMaP!%M>~!5TogT!ya9lYx&WoB4T`#S$^XTY_RDYY@IM3zNeI)9qC+!R?6v68bcHjHLuZ-f97Jrgjk-9b<5oyY|*ltj&@$hW?r18OcCNxm!W8a$1S#PuLwV>r2rVG9q>z!4C+;qt9DO6X=gwc`Y?OTS3_?i>q*q_q1TiAwtxgbg)C;`oOv9(?wOOvEPv*7cccMpbu&A><2X9IFT77SPF_w=FVV0OlXh)&aMTa`EY<UjAe!*Ez;rtNZneFLcH#m|7FHp=DZhrs^6@1CAychX%cHuHLN9m9OMAI8tOpkNr_ZTIa_)Jz-a;;VM3>+}t_Z5q~-mHDzH0k1dwIM2HSn$%WW#odQPUAKn?)E=8T?o4aSBC0^f`wUcpy0!EnXJAKlj65G`{>=um=^k4wR;?k{xJyU5yZz_rch>|W5lB&Ia>T=_j^EC)Nsk{<%K8B0foBRftZ<VuVog+WEHdE3a3lmO#;lSo|H7cgeW-z8q&&wsS8s=>K9{xj$NjZ%=D~a@7rw?x7@!_wI{H56*^z5B`zzsk7p}ns4eX$P9V6h7?PcvCM_5u$u_0Aj2SZpdD}okMWW>j4NI$n4oy`rkA67c%zhu0pb%E0fE>9VBNSn}?L2J3CcJXq>#-v%Hnb#xCgcOGuWcCc2@VuZAY^|&J#~MuWz2aiQAr_a1d~?_hu?BokZw>)F-IC{rFWhWfK+Vi?zs~Jb#43k#L=RiJ0`r69xBVb$-Conw>9ACiak=bsp#_NP=|~e*GobJhQ`Fxd0&gQMpdly=N1+6~$q!)vN1s*O?w96pznz=`TJJJtHiPB{!^AEHJzLOi!Sx<I4>&77YW*9AG!s(cxB}28ETd*W8c3>9G}7rUc4KC+ewICWlB|i-m#cvu-WtBVp$i}sK?uA_N)M}T(qOm;_szW=!o2sg^4kaL07h-^clF~a$m;{ud(N)i#Y!G*PLiXzq8&l@i?iOn9tJOTs)}gn#2m!c_yW^WN~SO!AlqJoV}E`d+e!l-9;MWK4Dm>%1}AWfJOx7(OcYVO)-Pl=M2-4801=#(lCRb#$1vt#2vB{w7XglV74x5u8vrMHffnn(q}ZuLN*u0(o@i6QHeTm;=w{wUODLcfHLZ=xucp67h6FsEX$EW?fI>3(4*<8<biwj)IA=NXm4MLMF(thWDdr#AQ1erBvSV->on#N!Ns#@E0t}nL9V`^=rxpMuHShaFLgKaAaT?0T@v|d}Xm@wp41|Rzl1kWr`*Z4U(N_XDz?|Wz#JWArN%XYmgJ4hZ*uq0Fmic7~1!hE|pSk7;zRjW@#rins5DBvXhTR#*M{QtZ>uzo0lwBW$7kq7Zyo;WV0!4?*ri>40@5Xu%6B|JQlpF(5^ePZuuz;&8yTwR|XdECx|MlvogMbSy9L-#G_UYiDz)o@Go&l=E@~F}D{qBFzOhPYD9LVpVwta`Y%6g1oYZrR+r9VX@3^^*<i4n(fX<zoIr(Fd?7bY>ZjvtyQf3wrm&8_hEhN;r-(?=`TEN8A6>|mBo*mO|v%8#*?uER+aQFV6A@XdsTMqSZrY<L`Q6jYMc^5gamk!Zo|oyk0$=9Da?SF>gbj>Q<ZsV}dze5Q1p00ILCU^S09I+(bW(Ke#?PnrR*9RBwHIwy!ZC{mFO)$2jYy;s<sRygc*&V^$PDxs6+OK~idq9p;fFkU>Y4k&svyt1>TV`*O(=&w->{pGa|{z)M%&zNj&VTlm_Fr+OYhto3n3m{m{M=nUa<2-ol{vohag667IyaA4YP4-!rf;~c;sC3dGz2wbPFVOs<eIH*>M7JgBvPsH)bG6$ceqcjc&!a<u1Uwy$-Pm+ET+sN`|M_UikiVK?NF0;$(Y@?#bB?DcJ$TP6bERKLulch+HHwA99}T@@Q(*I`ZQp6I&@`;(zc7lx8Rh4X1C0Lqkex@-kX;|Lk;y3<9+a$NJQkmymYbC`7RHkf<(H%C!Y^~<PZ`+_oxZulhqL@xmx7$bIKb(voqO-a8Uedw#+IQ8jpv}7%r`f4yja*|S-FtUt{Wz%)C7Xxaqk?%E-sX8U-=siplZsi4U^BJhltC=!$B=;B6u*i0fIyOg-a?uUJD4o1^n>(u?siDA>w*$-5Q6Q?UC*wtJ4I`5$JFpPB<h|hJ?`ne|mzg_;KPi^ZrnKDicr;lLGl7fRF2G=YyPeo?XeKiUScRzaId}Z7;kaLE6S)oH_=g*nnlavMhNl!*74LVr$#OAIO32B7ZPLDm)CO09^B|SU{Tmh;P}}*b9^~oH}{$3ftI_Kz$?Ih@ld&(Mgu6Uhb;h92A>m)kNI9oV*NIJfQB(%Hho%7mLpXaCs%7&M{~8SndLgS_{e~i2xHGU^vA)KIgJCusWFzf}O@x9`jTQ6#Yo@pB(M*(mp_fh{|MsISPhzsKGH#JKLrjCC9xHhF{cFwAdC>oApzZ73{kq;plE*ubh>Ghbf2x0X`UzP!Pyd@qH`bL=V{QNN12z;|`fv^CFMj$JITSj?QsP(!bkHH#%qt<_rU8k_4(otz+kmos%u>`~n;UgY;t=SO;6YFCe2F=UV+N9TkALl*)mIRJ%8Wn3qrUiw6cC%m`_pljQLM)Kuu<>Wb2Uu@cK3DbTjtj~8CG`~GX4dtC00Bs!G_teQUncCaZ85ar&FD@_~AV|qA6^Lj{()vZ$6PFd00Qim*ee`tt@9@vx)iSc=VEHxZHa1Ab@a)8<ho7zcTf4=PAnh!|O9DDKgq#ZE&(JG`T7TE(CUib>VpJR!wjUn&R=;`O{aiRc41DlPw<FX2U5dESLP1)EynOJ+~!3@A{lviHo?TiQj<c0e|Hv2<Kn-rQBcoS;!_Q_PJ^zF3~tDp60|M&J|C#QGrmNfC1ReY{5(VnB)3yDW3L!q;|K#0nB|Ey`&Al9o{+f2_DA`1YM+QE~bkeFy~K;_*Zp29w1yu>EcKIk>Sb-0!Kq@f%Hz4f>X`l=gDXU!JJLk5y}_9oW|K%IOw_C7wVk9qNSw!2~)+DCW^fTs1CR_E1T4d{wn&n{QB9099tMlpS%1G-{2$NnA1vjgEB?tXTo&XxzSvD#YblOIn=A}C=t8|QfJzg{&EPm~y?`W7ULY#+k?S08x1&xGoaw(EGIF({;%5CpFxEGR(8vD)|%sJNR`_-u%BYaQR-3WpaKFt#nB-No(Wfr`Y`o^r#U%`OmXShPQWICUofk+HO#Fwij1MS=YTpPR4_TFvN&W1>h^GdP>92#?7elTYJxULTQ{lb-e~5C<}aGfaqS706Oi`=x0x(<z3{^giF$iM1I1JspGGyJ-Qds~=JtG7Wp+F*IW*z4h2{wrvA7m@?yN=e9|pP$FT>rR6chPbP`gTEG7M4XZqy5BZ>!aFMX{q=+)HYT*$fh3>!Q0mlr?O#G*aedV~Q5sDfaa$RXT+`H*#g*My;5wX}YOaoeYcDxRihFk$IBmnQ5vTwX-JrS$jscldJ;R;cW=}wZ13DUrVMq9dS&Y&v%P+YQp`lICyBx`y~TFJWf4ZrLt+2;;B5ghA@Du45M>M_6NHSE%Iu!c2`eqCgWQJ^3Y3xejaVL1D+;+03nu=dHc=+86LW4mk%P9H8m;9wvmpWk?>G+$`rbd^%Ow}KwRx*jQ-e(YinWkiwu=d^mG2Mt-HoQZoSIZR6P^vHvd(2D6hrmpUrr!IzY&{gc1jD3^aob)%J*b#2YE(!Y3<3A1#x76%d-j5)U<d%*;KL3ecb9#VG!VUO(!!&BZ9{969bI-ytHgl2DEKjJi22;z1mBSn#mqi<<%p<0QB^3ibAd}26uAz4k>kit)%Nfi-p?lP@u-vlbSW5_zn2PZ_)5}6>!Z87OKY#T(THY30lytbwSlxH<RpCDNG)pjtgxnDa@0%nvzj$n#84=J90Qm%;3s20v+zLU?6$oeRo8*Ivbz@)0QFO2vEXV*^;P1w&0Z=U%B@oswdC6u&+XjvRsX^RY?s?-4MI$dp`M`PV(-RB744J1h3~ge^I*;PD+L9mkBqef`ClwPCH1D*<#)rmK$RM6wVggjUOD&Hh15&Bkv4X4#6#n;q9{@i+hRINo_u9^acEyOBxziYJ+F%i6jyQ7#-b|LTMiZzO#hNJ@bQ3nCIxt8MMH?9sCh7E&%JZA!uNZ!YL)04_LDEr7{%5k`d^r^?+R)#DD#M<H&5|V0^B%%7jJZJ0;eMr2cJ&Aih)h2LcR*`)#fx?$=#4OD{4g0{GQ!r)!@wwO`!DiN5Hgm4qQfxv!7&jaL32^qTWNE#Z3_oS<!klMFhqDw!#w+j1lVE{ot<xLfK8lT_7L2c`DXtb<OTfy<BP^63yLN^)a<tbDf8TnbKGEUF*z1fZpmiXfjz)LHXJ3>XN+lHd;yZ7<5C6C867hKruCHT_Bv4&Ps52x>Zk^vv7z{$9K|H&90e!Ak=9H2q{EKE*=+>_3UYO`D2QkEh57~$&w|xrEk@eAqt=3I_EN{BgqQ9ri6!G9Kl0c!LxI~(hVY`PGxRHnlH!<T)SrbeXqsZIMiNVzy<*ls7S4_?q<aLqETG%xE6U17b&E@2Fi6lD(hr3~^Mr;kf)Y+j9`$)aGf0g<dyssR@C?m1VjH_QbV;43;kjq!v%_Zghi{UeKXiRxZJf_!B>d(=PG*|vbxXPAz+z)4bh5-J-+3|fo%FDnloI(jLoVpu&gYxH0auA72Pkqxo3DLFq4tC4#E3DbQNZBCt)zaB&F*}!MK~jAJIyu>6CnbV&wMep*^{<jU+qA7#+?G+Ymts1Of$W-+4}<Od^CkTUVvO^f8)&%>!Ae&jDvOmC-so%TX>L9&ml_>x<$^H-{Xi$BFJtha+GW%;{!}z8G#6cXAWkvx3zHfcg&F?G9E6px8UYKW_|G{mkYs6pR3brq=M|5n+f2RHa%Doo?=MZ@H0}1Up<i^jIvO#!)Ej7qjd?TIMid&!!qgDH;F+xv`+D0k8g);UaT*-L(li<HbmM+XZt;tC(7qw>_b0W9CYEcMHn|fQq}!=bK4FLs1~&>l5P%28%$(QrF3BDe<xomAi6gX@ip#!fy1R1$^B}2Z!lUIs+6Y*WGGmo<#v%boj3$qIFP(a1r8A)zWCTsj2tY7px9H3`Zur!H$d_$D(4l7ReFdXEQe(bljxGLW&9D2#(VGmwOdPPD$X#gJ_w6EAF2-?Rx|^fDYBiseO;k3v^5|0luRj4s8oSW!ZLIC%(NpOQ}FL&A03@;M*!0nOWJ+$&O!hQ%Yxk;t8Put;bd=LgEf2PBf=_oJQbNY16Ns5&#AVl7N+~Up4sqmu)|3Od3w1fGdoq4I0N^uuj1jB9U{{`%ht3Vt}ZEvm(rjG<hQuMXNRnO_Vklpn+adCn@5<Lz6XjG5(zTTv<*e_maC?j^1@8pA8%QPEe3HHUFZ6fzQievry$L%&Bue1`~D0q*lG7f>lF8a*s$R^15;$>xab*{H%w%NuzkLpt{cRcXPOiICkn;^$Xh%iAZ_bCU#<OH)#1(<tDd&llMolh8e#&}M09{^Z1+x&hLW}I%lcrP8fGT$ThtI?G2W+|>xExqs1|^5v5PRtd0cROnQmz!2RL26cZ3;O2aHe!l>j<8aWR?xrdWbF@5NSm4BH=jrN=`g0QE{r=V&rb63K=V>^%6ljL?^8anP;vqigZcs!0wrn<5t8fki@%J6D6NZad%M=p1j2Zo-5W=ozdzrn^yQmS`s32d4uRYW0qo5t4@&8&k$RL!%0|%cQr?CIYy)qMU77IBgw3fEB90C-fRHvX7rGL^KX!jDU9gRy!`>Yo1)oFRj`kh?yZ6zy_)cl}u~8|9!p+3npwJW;vtez!Q^s50f><61g3s-Ih}c&%JZ{VTS-c`tXF99>yLAZFlmQm@?%OWKp#3Ke3{*>|4EK4jyysNNBgoAo1)_#WvQL+dTK{(E^YePt48Z$MbCUQA{-g!mTO%vsLx<7_s}?nYnJarII58kS%%qU9%TliF*ef@j3tgV3Le=_u2v+IjjfUyrp&spQ$G|jI~39uEpLzXN0ry#|qk(N*UOe6g#}_F;g{2<zWW=y6U%WnFiz*2FpjJ*eFEN7Iiytr(_X;lxW(1M$^DR1-!$v2#b>NJh4QcZY&ZEfAs`0udwWY#B;E!!0x&~Gu2g(8}Jxafqy<(X-!zm!@T34!8VKv!1RYRk3LhpHt7Apwi6vn^szSP?eNlUTkw7wI69KBa8w43>)3-%1p^SaTSQ3=LabiJPPKoF##Wyzn1St2`zx%2-A{*z;fWt61XB}K=P92bBC*vb8(>4};}H|8fM#fXr+*kDCbz*#z_J_Y$W)e9892p+vjT7)lTPSELPE(V7RK>msC*wj_!-9GuyUT7FCOim-3%bN<)U5e;u=H9K5WMVnn{rkws{P9Kvt{^fXs4fr2`tYNA+Ty@x6VFxvAVy@!Yr1s9gY04uPDrjS>GlEg=3e+(9+KGwdWUPdZE3u$^HP9(0s1p9t+nC5rqXl@elZ1%E2VOiu8pZm1$j=HC?iDhAjFig73V0z_atyBj?B0LwVv0p`$?B7`gX>)9f#FuWCSz-c5)2)sIcm>M?^FtJSQnn#@v(=Hgk7TkQ*1cX2R9|yj3M3Nz}5e<*TwxyDRQ-tuOl=TUnFy6JCh2HwL5G3HELb77V*K^h&VD7kX+`A7)GbV6AkceueuMlu9c&-s^fej(ocq+%ed6H{XH93eq5OT<e`dBlHBi2sSez&cu*Z56JwVu%YA*BeLu4bH!8hhK;A-)_H7p_;ECi>lUbh-e8H~TIeU?`87zRSe865<PLBLg|!j(5|z@ruV6ZqjeQHY6Ghe<3}|C4;3V%iZ(y?o%gR(tI<Ip&si<=G+atquUcDe>=|&@?ra-u`?U5#n3H&UZ!>U{o!7Vi|T6W#nSAUhMnVV-#IlrP%bC0=Rrk7!}H!(x0_7x^WX!~@pyhmVVUNn<H$s$LuTfc(SgF~XW?{}89nnga}L^le2fz^I>NxR7RN082S65kIX^LK0v9_PG4A}|Z+~s;Hr(6Nu8(LBKLUVbG2trC3TiTs%T=lJ<yJJbJj@&Cwor5euRS(zWU1~js-E$F8J)Dh8Oi1xTTk`k5|fvEQYEzyBD>%QQunhaD0siF@q&B}M>bi5Ct7ed)Fk+nae1{6wV9WB*Zc~4bTjNy)0+-IXNayaK5DYSowHO^osccwSY;^;Z_cJ=aXmyTPq$$TQ?>y(H<=@kQ1rGih$&d6LZd@WmB%d5CO(T0D_07hh%<QL0qyjdV#T7PEr1(6Q#?LHbkDQE9E-+Yz-2T~0Kp#f({FZXg)Yg>vRFSeEJqUCmYFIXzn@$eG#@qoR}Q^kx}FS0A18wbZC4yNU$X9VR@g)rYzorl_x+7GO`7S+yn%4{;Ysz=!y<b2A5CjO(Om17;-TB61q4d;L|%`e<MpfrgIP62R}*5lXPAG<DPy(qc!RM$qLMURH@Zz2>Fh?1)NEM-$NJX)44T=7d`b${idhbn+ru*!gBsY35mwH*RemNUd)htB*`q$U?*Iu(vrYaACiJx7b#TDf{%{|nHPuxNmUN`&MaFy&IEG=z;rSJV!U6h8`I7qLJ`u)^Jye}oA<~8C1L^ukdg<|(4NeKi!jJb9)~xV?01?hf!^{B0=C7g5peAC0J*-Uqxf~;o*X&IXfcx*Bf@TNX{|@=gmm{HUq+7u(p^@pS4c~~@q-bgLHp7yiq^Ez2hNKt{D$2lK@{k3_!bkdziE623_Dr9ggm~Bd@Br>=ep?zR5muLn6EL|Y0==>i#&`T$hM8_lLxp(R&pA=d;=@LQ_#F1WFl=6jBD(_Kc*Af~LnLJ3amW&j@x)*NK+ct!lvOyxdex2Zl<9rh@@c^liyw}s7<aIth3;tn;5j+qBm_kLMN7<;sMBH+akzY&XULgOuYTumNA1H0_aD&eWq_keU$Exmtu^N-aDS0y*0_6$h99F>@{DGJ3u6Im;ze}Vx<eI_Ia+25dLyzoGN>QOrl9ac^3el2u=O#yT=87T^R>8<k#yRB@C$Juv^+|-N+vcQAb?qYwd^;Z88#C+|F(ZXA@^jmH<4mxKKfc2-K;=K?-&~|0KI`Lj<0+t@$&J;VvRZwR*>hNfhlBOv7A4#fPW^P!Fa_8hp|l&CJGu)hTYSrXYgy3QTvJ7r2h<g+~Mj#v4nSPoK7<=GCbHvcN=PrYWK?&TzsnyTRqxUkZ#kqbMQBwdx*1s)ZQ>NZJ|&h;C#4856}gFp7#`y?fEz3k8o<jlRgJXeb}_&ax!rm2Y>#XBRwP)Rv=*W{OL&yTljit@^jYAMni#@o{RVZ%1F=<oH3c|-a8Y*nM;ch>(EF&QWUdU4-GE|UEbao%u4x9OO^pre8X&Lkv;%HL}Oa3tNQ<r&vxsmvG0U1UJ_sp_zf!mqK6!`9I8KDO8Ag_d3atLxxrGxut%{KDigfGZ8Ist$Q7owskHa*yQlh*l-7gQ*;wnbBQ+G$AOM@cJgt5DDWRy*!3bdHW-p3SvDgShglKf;BcDWfM3cAwaDteN0ro#E4vQCGTs~s8Kz5ZBN+zlzeuPKzAs6W)M}oWNv0B!aGBEEMTrnUBBP>6pMsu`({%8y*ZYTlZT}48}OoL*j5}lcGhAG)gs6Iba6<4_0x*<i_h;#Xka}n2<ar~ArD8UMgQvAx|V%~)(MkCHR$7&$s5dY^6YCwa_<yH6ojE|qF#Vg+aq-}A!=-4ZmlQUeIgDUE7Y=5GIzjNLR95~2HK*a0Vm|MgJgyq3QQ9MFy^T=d?oYUfM<}s<-LVEuklyiG>9`7D0av*KkWg~AjLo6<)ztGH02VyAon_p!E6XJZxx;$Q-54?Ldd~J)zyqNb`4}A{C1TG7XASrO6=B{aLo)_yM>VAgTUp)k@=~fI~c>ecTY^)t>T+E%`yqJ+_1V1vgQ?!Oq$axI)bU@l0>w79Geqmlb0WYmX^hEY!H(*gHN_OOkY2S(MH>!nqoar<weqXoLJ+S-;?uXgP>^vK>MyZb-8vk!*)*puV5G#25WGLry=I8K(^dLCMqSi;kh^Pf5t)8WVS005EJ-H)b#ABA@4Bv+wR*nRYRQQ1w`J^2R5+hu4Smu{&31UZahS302w$!@=Xcl0T<_s*PTpcLDe1vtmPv!t%SAenDlYIoBXJ!d=_~tK%N#w3O0^fOtoo~!$U@_8yZW)$6ho_p3aj&*dg8N3rHN$6<faNuFuzLT`HVM9U1kemKq~@#ZT)yC8P}y|EtntcC%`5hZ$;DRC=P+9bP=*mU`NR21oO0xjiSBqVDF&HP%W}CfcgwW8KJ4~0&m>Hf4e14z>^uQP623kC`@FPZ2k+^|;{ImD{Xfuyz00OWKHXG|BUEo;%}AqdoE!+JxYw>HX}ajx!t_pz`GEC~P8=yugPzGerzb01j~0UZ!N8_`XZG@f38gzAnawwj<^<f`{=Z4_BpgGjVnFG6Y4C*L&k<_RS6f;FcLh`@_KA;1bo*x#hvP$c+yyYX`mc?JD=&M6dM|SbMDmua&2hFklvfy^aI1HnR~|ooh;Uw~tp)wAN&DCm?R;n;W<(p*knIptN#8Ih`xy%X>kYST91>$rYtUlRmksBrdM@Xo@fK;?;9eD5-0vCq2qtGciw)Z=V;gig&NByhsP5ExFyRS|ku1PEoA>J1-czK=sQmNlG7Xn5=as1eVN^}A?e*IZ(`q{9<I&IeOq5`jG}4K9rn$lKo%Ta2Cn&?QX`WLFrRhwGK#vG6Y^S@PW*l^^mJK^-8|UQ!W5|f1OwzGV9=jQXSTlkmWPydzF1}KTMan*Lc|CEKq4-HQ227T2&UaL+uIaJL-mn^S42o4c1Mi>Wi58q!M_~-RcVO^2GPZ3Sa&smD=j3+-IU_tV-r3H?Q(#jDoI|RGW0Oc0D}(p;oD+pa5%Me+uzb)sV?gjAvawq-#5n(vkA(*9yt9HDp6&!QxwKpF6cO6M)@(WE1dBZ}T2iRvu+?H_LqTn!yr(6-jih9ntEbQr5r(>&uFp*C_29EoVq<@fc6OZcFPrL!IpB;Y34!hKXnJy$J8g7Wp>K49j3YCMY7#V*ZoCWPYB$I{*0zmuj`5%qVz4;xoK#4c@J&dP!e8_Cv*p}v<?L|i<yIO^x(e@enERCBvCE&NQQ$k;siO?8pZtTJ(5Ts-<0%Hm8Hu&04$PD+K-9z|%1x?_=gcs}FJXEP_ECc`aPsXj#81*ca0-OPW5wqC-h~QD!z@hgtM?$D)5nu%NVU|0(_JUOMnZeGD3oG`o%+~Ic_AldDV~KyM>4e<&DIsTXs0yP!DS#|V50N`x9aRr9xW1wV&Y&*Jzjf!#0bu_R@^$KF*obc8{pt#e-N{G<CQVbh#`|;RO_6B_;2Z@y&*{2<AfJ|5t`;@mT0JAM|a9RXlS1Vf*OWOm&Al+enhnsB-3>CH^pIC?ZA6OwsL|Kwx{@bc;-&cV-$-DP*3t~#)c$eKBvQtOJAME`u%0h0Bz(E<N_VTRyAaqejk`!aD2CUGDdXw#qK+#Pls|&(*j>Sl^qlpG35w!syVw#(sGJS%+#c9y|X*BLU7$|-IP`-Kqz#jfSPMN8wJ}LkV^PjE%Po+sMzl?h9K(1OT$NY+i9eYlL4>>nCDgPS+`Dg;z3Y|G%()iF=K$$fy@Ou^E%-HpA`f8+lbqxPjydrB$<0-G!+IFpfWlR&$x4ZjS1G>Uh(UwQ8_f)f$~jf#Xkrt1*4yX85tsK?K)6n;Ji1joye~s^DzS#AMv<+oA*Yu@VqmW>M%n*D$tbDWE_+AO!Al=mJ4P;0%GeJeQr(X*1X;J;M5*hEgbmK#;^%vtktvwuPgg>g0qyadhG+hawcS8oS*^+)A0+pB&xB3Z7Y?}e4DvW#yT&%j_o?^dGpwu$X8o*&JY-<%K6MgUCz5fe4q2v(9y$`f@ij)hKC#AjP#mCm`w`D$hrz3s(tjQNVYe=xOkb(Sn2l0H>z<C6WR)|r}ly&X8Hm0U=EA-`I|2c$Ha1{C<c5^b;?+KWWqruh41iU(m<OAm?e-4lhQcYR$$99>mHuta#0y|QHiE5B567*si5<qEK<O63EpL(WnfYb@h-pF)&U&K3}PMuRt+1FS*J%jc6K)t6LHO-;DDu`q=~$h>QkE_4x@oIix_-WP%;0SNwX6)k^?rbhK^M23%AlBn;|*y_b~*#$s$8nh$FyUS|R0Z5h!Xj`p9*X#)*Q7B;&EG!QEjHX-LoQGMEY~1w>Aq?Sa}WH394wjG2FubTg&2!@*v4=QUp$pR_QuSe7XJm*Z<YDAno3j+?FW7yN#kWas6040z5rhkkU=pz{+R@Y{OoI^P~@Z_?U#1kZ!9Razz3pi=;Z$pObAp%251QSO)1$@fA<XK_;9jw*%ubmdqaAS%HsX%p;EY@w-ufiu|4TQXf6Ca%4v;I$A9wry)~z)?N+^U^{s3az}`;Ne#-N)|%X^*^gc!$1`GNCFYo4=rzeVkL=VF3;p>Sa27BVSx?!IZbFbU`P3w$N9{YKzPnBB!#kbg19yrjf@opp_9It(hs@Y^z2aSdUPjM_$qcDi*JW7#bbVQ8rT`vNAGXCf0X;we!bueiwR>%b|*jw$pR@~Ud}pjuKHlKcyzY5eCPRjI&*wG78exbJpL15wk;XG$w^N#$wpuWbsb-$=sEUI<%u}+O(&XI?C>Bx-Hm2Jo+mEU6cs@o6M^Urub8$!TZy0qpjIN<<CA}`#x5Uf1{{QtEuj-3Iu=j)J+Kc^XTE1}^Br<X0~NCWn<`Pp>ru*wcVk|>J>X%vyU~uwkymCDU0l&ZmTgN<m|d`L&J%y(??HZCII^G0W&$wUj{;WH8v{wV%~`M@IQ0Pp2vd2dl}pdbH}M()co|0cLle#b5n}hDo~D}tlaM^VZ;f@*F7yhX2D8DVV$#VQLzC`YT^rCKx5W?}c<$+^j0a<%ASWdQ1Y|Rwn;9)9^9jD*^e{Vw6sdT^K9RsdbnH12yIYmbOP~dQu{QT#sAG^W<#*#OXDF0779(C@iD8nrlYAN67skahrWg)(dM>#?ZpgC0tW0ICb(6Gd$i>c)#6Q~9$jqGRXOHu$yeerw_Z);v)6>%m>ZvgxDDYr$vi7L<6olJa;Td7i-E)Z9#N+sVa{fT980grTG6Lf4lde+!@gNzL8V!tU7Xu`sI+V{!ui#hc1|KH^`PJybc}~MRoA_$-9Naw*jVZe{mRP}00B+Co46y>I;;_+7-nkuX240^hK-Bp}s%vHCb3iAm8?12A$p?B;mc_;P5WYYiUTykT`*t!RED=fyLtI5rfj+s>rftNGa^%H0gPI^cm~^(!7}G}PzTE1Fg^poDbIX|8CogU<A`luN4_3o*ZH1cico5c13sS~&0Mydssqc*~v_VMr__`xV#a=NuDLl3)jS3?q7~Abu<vE47X9KX1D3I<#eP55~FoP!EHVxP6q9t3r-eh6<w>rIpl6#D#25*do)5JKkK5&@Fqon3JNUaKF^LB^z@&BO;4A7^U!3sN;Gbk?i7zM<W;kXuqkQ|BjvY_A|Mrf>hK{m?1`XrGc=V())aK&@ix5K|}1hM*ojBt!RqI)H|JZ5!617T)j%irESm=dW#j{J`EB>pw1U7ndah|@fxvY&NK^&FnRfl!nQ0p~OW40n-DI<SwR5_c=6sY8D%xoDP|iH|)=&uK;{fjXDz4zrw`SFr(gHenYoW{j33uuy2j>$xDvYZ01x*uYBp<oTrIE3(cErXB8=aB|LWL3?8106#quFESMxeGG`FryN&fXvADC?DE&ysLaV^u#|;siA&q<)ib5&D#Q<G&=6gZLul|ur7DEY=;?e3LvR_sXbiR~ISaH}sEnZ@{e-h%yC=V6ynsR}BP);v`4n=n=*rh>BGvR5+Ph*Hfm{GG%TsRW=(S~BfgkY(G;CKOaP0~;vfq3cT?BP5OCt?eZCt^`Lt<3gsR1P|#7#N`&TJL%GTd8v6CPNYffWD{pLSwn%i)s7BjL$@czm@R8?Z1Iw7cEz4Ms7qkBo%1@%E-af#FQuUv0<6CAL%F?E|kCi{OpGzd8Dt>1(K?u+X{j&35*X;js-p{Z(k89DR$QvF`L%=I~sPi%8ZfdBLHX^>!||qYLg$IOj*_h-#DPFfM;4xYHW|&vxa{vB)5#f@T6A>bQz~#}gcWD{uYQhLcplzF#B~8QOP@t8jxb9pwSa@qb7T%0-Sm?u$u$)cN-yU-X}?PtM#AF0SS3y!ErmabujeU}tB(2UuR_nHh3f0oU2s2qq$7W1VIIJW-?@wBuIpGxHY!9ID48m&o0)#>X1zy@@_sET*r-Y^6VkqYNd*LsBvgpkfJAYIKt)xZzu3V`|2O)l=3YGbbTLPn;ZlbPCO-bq~AE7{)eI2-qLfjPgLWLV24Kn!Y4ZJw5y|bU)`<=~z<?W1{`!0nwE~bVKLM7ng0_GG^*0WqoWGiO-<t!=@uQE{L#Z&9JOdWZ3Kn_6E~bPR?5W{xE}viuj(69n*NIkG8q>QPe^e!_CZ-flkkDdEf-DAQXwmBz4>D7A9edBcYny3a#A}x6U5N=m-;j7}4ceGGjCZqk|&7&+yft4@YFQY~_PNXmxb#m>DV4KNiKZx(a94k;E0%*$rsEkJDG@8G(j6>*K4=`~oaOJrXh%D?NlfquEz#-v!gzI_9tNKJ!Ge`@@6)1$n{uZnOoDSref?N&wzd%Hhf}Wk6hNGc?a8O1_Ts>So!)*<%c)gHsO_@gAp08f47d@+60zq!&-AZl+ex_MS}!4}*CE5O#W2NSJ8hUSrd{EQs$=Eq4RXX$CEZX%4WXPHdaFwo@T(0&_4|z_MC3vInQ;;x}|n&~Q-FA2VfOD*LM8ZW~h{un8x(B~>r?Fs#J`_^g^=XSLE)UNyvU_+*EH4rexcBpfkLh=6)Xo9ab)k?kXPq+a(Vfqc$$r~lc|6%Z^h;fEhW;q6g~IpPF0F~dTTgQs~rZZXS_)nNGTTn)tmbi=Hpo>x<WO+Mnuf#SH@7h3{`qu(hra)|aB7#v2kI}$e<$#EiZTKg$5&Fw1<5mPLD=?aO%$lpEOwSq(RMvY=f1j=fRi?|sxM-dPz{^jZKM{!<U`glH7T+Kj;g^T6S8*|T!`OwpJ`}5QcyWkAWaTRY2Z)TLe7z><62GFJ1kA$tZlI+hE>Ja;z(wZa1Ur*d#G+_I>sJiK;-6K~@LZu*&0K<$DE7`+Adq_tOYT|mn$})z_<1V<4wPH0(g)EqYHz!DX3N~wwj{DhZj#>24F(Sy|2sr~EChE(#B~DvG>dA`;;O8&|3$ucXO}?(pLQMVisLz=ThCs@pea2IV=lPDoS)>Rfj}+!4n-qwuo2fCe%}r<4agC_v?i8=LX6k0PQR)n`9=RkdG7OWTTff$Wg7@6u$f=D$XPaA=4-St%D#XnY={I9kH)_SR-u<>LRTwf%4cQkBh`b&jZ)7q=)O>d29|$4gh>sgx8R)~jQwp|y{9H|b!Ojh<)sbcaEN<MA7(vs{!36f{X+(VGF_5MMX8ke(Q^;jeqLQx6>>i#-p||*JmXbry{sWO07>TEco@QKFKve=A6@ZFu8<Ln5NZxGL4HASP!oW-cOoV0k-eZ*+Q7+=G4Ns>p<_Ch6c@`*k;gNu{3q9WFVqobtfaVy=+&&WKF>-Wxw<;#jWwaY;wcAgf8DsgNUV<l_DOT0C9Z2_4dxmD8w20M==;jvq9%lffi9lW2akxVPLNAz%F_;aFEFNPhV$rz0mF^o|9*1|t<H<v|OFDwCFzX6W398RpFR=ot8i&Myygr_D_uLJR&()`4WJD(GA)I`}E-Gldj1O>U8{99yACL;cHouI8o=BPvC=h!bz8z;c*fJ)e3@$pdK#B=wZb1_R`G^5#v`#Bs=62IL*aysLV5r8suHgYbx*mpJ&VYDoPx3K~Kl?=}D!!*cRFAb|R|~qCx6o}0_h#I9>0DFD+RWi(!X8#b93wc6jJS_2b<nsL3oN5j*AIA^Gx7~W^)}-iE|wpn^g0i)d5RZJmd@D~PjD2w-VFc1dkc2z@Q{$o(2gVJj`gdb2HPsLae9s(HSj}XV^eqokh9KmILYbq($VVF2tKq@t$cM&eNGK>ba>+S{a^dAR2tJwJedS+BpTrGR+sD7JuWxL>vG!(?N)zgrEMFv^b)gJ2V4zW@`SL%c(6@64J4cTCS}r=W}uh!x<**%7u(KL0b)&m=oUUs4G()XMYfT#1hCW)20~oThH8}deC%oE;_>u)Fb#sRJgafUF%{y6fwx@>dRzv<|E3B9cxHO-jQrt7C|~mio?xj&=TPr{xtn_qESzW?b5yKK`f;KqyNjUxpPgvE>tfOzEqNfROU4>8n0_&WD~`Kp0zawriIg_<&rISY5@x}T_l-OCZwS}>8#x35hy9-SwMmFc9xgY=Qgb*A(6MJthchUuF#mSxmnZ>Z;i0c|#oA{I$c)@dnUr%5i+hAt@a&U_(=MgjfDgZpkL9qT)bb3~C+5*pSb6rQl_n<@o{x1Ia9JOtIB`O}1{guH&{eIxa}V%jy2Akp@TZ{0U<`(RUc<(jbgtVJgIyDq`fJxf-c@afB#OraqyU&GHI0C}Z5ttip)sG~p-F~iaq-s)rQwK>*|Sq&Y^I8k@$e`^mgUnm@Lwo4G!(U3&l*J{^VmrmHPCxQi>*yOHji<D*`;|5ShVMimyU@lH69#ZPCEz5hPg*E=_ZDEks30`7GLsu$y9_tn~!?(ZcGHHj}ymg2LZ3))@%dlU<kI$Pk~rs18-z50TZBgQv`r>)6Bt$4YufDzh;*ohyw5c_H!j8o5{=JIl#LhnVV0RyZA5T3qu#|R6k06Y8V)Sliz&IY0}GxWsaqIYbYh0bTbI^<ifABS-LV6$@YI2Uv>-UJWQL0*I6_5v91aTk5*nTIml<$WkK7I^2@L}6;!|W5@w2;HH|VC>2d19LimEnopUBvO>;s6K)tSJ;&HX&!WFk6cf7*53Pfj>0JU%*CsCkMI=K+ouLD!{Fk1`xXo<!5V$E{m(qlOr1?~lB933cz$lYl4dx9;D2Kd6vk$#gN%Sa#WSuEQ;T#G(^j{3n7(S3E6q0F8$EiLw$<&btfXm_K$&7?}KChGc=?C!<!Lcn>`*Bd$zm?4ul&+`h$7z735m;wSQ#mHZbJe~~2tbCHH;}jdin(UHL>oCW}ca8NF;)w44a~$1dQ&iP#rROSC+P23TCSLfU+RpHaw4H7+yyRG<ym}%SZm5^Ek6W|#`e629Du9a_fB-YwkH9x@I;J`urK!uk$8Xil^z?tRv#Z}U4>mwNS9-RahZla(f#P}W2+NR4`dV-Sb|AWpRP+=Z%;*RKVK}k8_Lxh)DAFmF<7#g>qy`-G5zuUgqYuH`;V_B+Co@2TScA2<jv1g`vM~)$2yW3(!V@1$tQp29juD*J25w_|y9xgYhyGUMA{6%{<8Y+h@w<js;z2ib%Yq_FYZ!ti(>Ur~-2E3%F-f<@v}p379m9?ByMct^p(p2_d$0jsnsXsEtlLxqesQ&Xjk%H2GkUL>+8I*I8fueZXKB%5ZR51Lu^3J671oR3%v#AO!2*FaU4F;%3>(btp*f&WFox3dW8?3{WC4P8p4!+hkgZM|hQ1jD0r?ipwP`O3vr#Z-r-~>a`5KEK3Rmh+D%%iPK7l1vTo!vyI<Q|Q4hvM~_1rp>g?Q@IS@EBkdxDBlIWB&GC7Jrz@&34W`@Zvpgpc~f@@9ZGWD8Z2p5Pv=Z+g{?lPWMnPENbhd2bt`iqO3y#L%mtD;M+2F`EE(0c{>1sWbGaHHO#5cgH_lF%8nPQY{k_9rD(RAJ^f1$AAOuL})XH<6`8RMsjE)d!fCS#7;`lePig;!)>;^VGu`d!(_)vDO&Ov?DD$By>O_3wUgfsr$;Xh6*i3W(ELNS_irMBi7X33XJJAe^q5lyH=Fjt0@`?pW;j|-4l$vlLJ0tZHqszv?ERv4tTa#HgcX+qxET=xg3pM$-ZQO5RMzayJMI&A!uT>Z+7NqWrYUhn%^Zm-)2o@;V!Q5o+PwCC06g(Tl2j0Nd!xoAGYmLK=Czh<L9MzxeeL36vi2L?flP9cTSL&L)tElpZ;a(zmOGzkhR+itc#HKc*%27fnJ`I${2E9p1~9w`z=Nl}pTrP(BAf#(mXiI`ZP=d?F;EYtEafPz)4nR^6C=XK<N9=ZW1Is@$Yl?+Fbu$!bMR^zf_v5})gl6Gve!FP0J1t%H>j&E#81UD>Bx7!1P5+usNPBZlTeCq#3wf93Co&$Qq68NSmgZW>~7*r&>tz~(|fD0$Z;4(-O{45*?l7<bSETE>qC&FvMST&5U%*^1}=6EIST^+I+u7qIy(>l#GV3U(vk@hi@tAG0z8`3RWzqtwkSJc3H-(q^x;-hEOWX>&B$LAYe7ZD265S9^b-7G1y@Wsf;1gxHhvT)t|Idcp8|-OZTn@6+YV@+hcQ{e5Dp?Ag{fFQ;kJ7^Mtn7FNKZ-wy*dB|lX-wMfU8RcHTPAnI4sIenAx<@Xa(1+gf+DYAYiY2WJn@VM#07hL{2FyM#jvF$L{RJBxYA|v|x4<I(PIoxJ|AYi!sKTzgyX^$dS+aWkrsYef#!=iG0wcJZNIJ97#w6k48TunXl|fG0r;?`b$J&Xr3E08G39hXIw2)o+y>zH=M8lOWclo(_K#I8T3{7BRamR3`E1^{^n1~XOAMhLF|JP3Uz7-UJTrKqI`J&FQ%q2*O;Jmf?>l~0W(V2ZQ;(X<c~2Y9PB+D!pJA0>-__yHB<D65fps!xNs0h+NSkQxw}IGLUL*$2tv4XUPH|yt79};*xh1~12S)Wh<MgYLsd>dvv{3>=1;~wmuv!SnRIBTA&WZ^SSc^V&fEx>=q=G9skcOrj?e1$=nt>|YCaMQESwNS$q+|Byb&mur_c+(h|{@@qlXdfuc2h{cK>JuG<;t7zP{;y>tS1HX;D4EbHM(^gR57Z_MP7W_74Z)tnPoa`3Tg$l&D;pY+rqJO)IUzf;rIYyuZ80WRa2s4Pw}Lc$eUw*@7$#H7{m{D)O`=W}F^zqsYa1zH&H-S%k}dT7ZxAfd@^QkGuGXsSNQy?1>2s$3k$0T`VXho<5OGZ+950DSStE1Eb&O$jFjrvOjTV^-II&8$N-bJ1j$}J;jqd&*foN!M1KIElYcJ5tLQXjQ7O`rkGPgwSA((;w5@yheuoNbbyF=;c3b_T*D|B^TR074y-{7l?E3Pmys8V$e<b^sBf&gXKH>-E@8R^Gn~(n580rBvLN4i&Y;s`GnHy{A(ubX+-JzX8zlSiKF}rM&%#JHceGMmhhe*EPBZ+#5#r*kY8%9R`SR#B&T~8FoO;0fnbN91G1h~Q84RsPN?uQQ6XA(bZjfbVJlP@4HVLhb6`~)QStMCZ8SF<MN77hGZ1~ID;%c}tDwLDIuLw;BH6U8dHcu@<3oN>mK#Qr{?KLnWkhd9vg5V857Aagyg6a2XDG0!k<63)1dJ9vz)Z>I@mB6;L`rNklQ7EFBND$GOaZ?tIqK2rc*`@V2C~b*u=Xoz4A)VF7EZ#rCSGT<%ygPisTL_&f5x6NNT?aI+D`Jl8+63U>y}hyX7<V5NC2ZY{orxWf^1DGBy6vUk^Sr&9?CV7Fm7~tI{kO5p#@y;F*?k>G;NgJtCH0}q67K1qV;v>$bL~YDe&1@K#N~KDr*;;9z?g-^sUE7j4I~1?mB9q3p%b>KWK|x6HZob+CJaoEB8YAfj>pA<>dQ9q$hk$9g0O$Z`3Dz<Zl?ZEu&edRY)j9)gEmis#t5LG&)||V!yfdd{pE=QEZ>k4vLhdx89n>+?0`K4CF;c(IPvx30ilJvilc|afHEJR{k96K+#0Ak_n)K}xVZ%D$G`)aDfCAlC7z`UuF)@>9-nT&DUPY}WRA5MYzm+Y^)r;+o`#sVoClGyIWL_)xSelerTFuqexr2cjGO*u9A%I;!VW*3`yQQdM(dFt_bmMU5Ao~Z7!B3{nNG`{aH|k~IwdR|u3d6WPqncN)lqt-G0cI6&2x3WJi_TIvt(d3Y`^GB!(C&A)B6jM)TWbd*pu#Z*a8UhTyHGu-ERw21y{^BZ8|W_|D6mK^AF;nK&*aTP$y1?z<~G}g>mn+$`2zJnDduQwfWCIe&Q;(>jb49gGNmA(}xEz8Ee>bHx;ID7%z92I=5V`Zl&{wZ=z7lf?!}f$N#!`e7Bt*6=aU5Ni!WcA@FyvG01GVxo@H{ZL|-M=Zs)}HL%sCzL~zmXxyA&w>@S$WIne?OyBIafE(f4A-0g;boyA^o^a`gGcoN^IO_Dt&jO{%1DIM|$mFdL2$0jv*BSJ+%|d|S&`gEBS6k+f1|UTD$(5ue2JWQimX<P96im~@aXN3^3&ej7I+`W`m`vHJ0K!W;jL<E`lEO@=`^=ex4U?L&=T|5D(h-KqMeIq7w8fy<@_ci&j6+bk+L{=pdp<UnHp;6Cyb@|v--*>g5Iql}2jwdgpl!ZK-Z?aG+;o~J6lURNzXv*>H^V|h;m$ELUkK30F^crOg0j~4xO`MAR+)8k`Kh+qMgPYj?s{l@V9EGe*sXV*>Cg<rL!E#t<z;apkX%dwXF&Kf?=Np4k-V{-Kek;9`vKr*e)eedtVW1x@L$f&lSN>!NG2NNl|gvvaGQg0-WpjyBOKk&rS*CouNW6=&ESfFh)vM8B!!U+ccXz&IVZOwI@cQ#`Dv4%d4`X9p`#WhufLrq5XQop!PJ1~{B#;W$Xy`N1rN#_UKwXFlh2C5l#lF1dlCY6uD9v@fo>%`A)RWsfeTa<rylWWbExdyHq$3W;7dsbN)8_Z#!y|gRCr!2%t%7po>WePw9Yo|maJ7I(Wg}JBg`|)>1)T_FO;!pKg$VE&1KcLZYVXMP-?54Ab*u`6l(Zm@DZd|*9mChPKM=ZaxFdn1l-<Mg#DgF4X&6Glh1I=GwilCDNi~iZ_=4g)R<odO1NW~8P9kg7e~z7$hNU}Mk*J3rGyIxXx_!~JkG8UbFJ1PRHIUXNxKL;J;rf+03m!h$cLABM=F)Z^ZjsC@fu|k8afJk9f240Z>e5~HQ*x8z%+L|EeL?4ni<J9kqW2+B1*MVq3sL3+ARP;iUx4fu?><{Q13x+Cij^QmqXcoHVRyu>d9lA1nt=A6i3ZzU&x-;Q59FZ=>zG~YjOEdl41+Q(U0Kc!B!ZbD~O^2^5azvx?|Uh6CKBlmMD6eWK!UT;MBT@x-|?>Uyp|jfzZkInD&P^gbn8I8%LMJ$YpzA2G^2l9ayLiQzlQg77>ruGhM-BGlI&4>8W6=B@MM5m#ArT0=X}Tfv8)hd$f;#lb#w)LS*Vpoy_=xQ9Q_DJ^KvAeqk0u=NCxl_=Mno^mxueG4Ex1ek8MeP`s9pC5qz-eL)J~d}9r80J<(Bxxfq_zkGZ`@XEhQ#LF-9RG?9>`x0xw^rsS~@9+SD&4G<y-$k|x%zg84-aN%|n{>03T4v5zsEpY?Hmw&t#kh$NFr-rFrIEjc`PT_Xu+Tj}0jmR~miyZ!xEy)>;$ih7*<zB-ubh3^Ze`njeZ3!rgFD~63rw?)%Lh0Xz@sah@E}55L>d8vJ1z~J4kjtdL!NXTt8~hE{D#SQ>7|T;3%R+r{=7*5oI6iNBQo|oOwz{I#cucMmqqs<|4f)0<MxT+_t{pXKF5x4*>4T-k%g2N*vJ*=WFSwvF`av7kY%^uz|ne`!MNQVPT%-pGw+S0@c>Nl{b>_-v!c&R(`pX=6lRZSJ_*Pcj#!Oe+P!gd0w7X`Ph4e?JIpM6v|h2wnI2-6=N0EL`T&0uHX_B!iE8*o5b4U<o>(nEApF1XCWVm^m8D55B+U;zx{~4QXoIM0;{*qCnYM>+<?~Kp553+unQz+K#4)T;kY}z-oU*p3T&Nwi0Rbz7#F>!ZbXPu%^lGSsDWL(=2&bR<0M0|zV_!J1_H$Gw6Ui5l9)zoO)5AEQh3Z*fxA8gSBw3!plkP{B%5;$7mMRglH$2(srT3fadN@S&P)?@e#nqq)m>qRo%J!MnhMe1E#C;xGN8xHYR7dunyf_MH)*}Rvl4g2%Vi8g;Xgp;<ug28U_ELbSnGFFDk>8?<iY9p@t6YF|G&^sO?}<GX$E<yJ=wv~I`P*v0mW<{t44Ftku1KVU#K3y6N+2KGKz#(*=fT^t#SppD8gpmoXmglI#3^FG;Uox5d~k6LhMkfsd<^{E)}gCiu8zJocg4$k%<MguRTG|VwdwlE$kqVZIR<ZNLT?$<eb9Qo2|!QIL&G*qHVPjfV+;^7Vqn>ciwc3j?<*_&{PJqKW5Ld?z0v7-Y>gRKMCEgC!qO4D3%p6!y>}X1h*T;*+TriYggMr`Is2#CL4?q{hN@i8bMFXmVa+n?G0#EfW(-#f#L)BQu(Qx=GT9<4QZ06<w3aO6MIPnN6Qh8sJkC3>*rhN7km3@v$haJ?65X>2Jex4Uwrf5^f^iZ!DId*_*P4fR#9%Nm81jTUaBu`ncXg_~KE%b{8L%3x#E)C2BUUxfdybT&Zx3oH?QaGno+?Tg3jC|Ib2YdVzRew2F}~V!+Q3P_#a6w5sT=T}KFI^*LK<ky!<%Q)7~W(ymSH;R`PIrVRA@p6fk3#=<ya)*9tL8aR)932ab#*_VmC);{g6X$cQ?-E4Yf-PPw8-GVP5_J(fCE<J;PlJT1oD+LJfp}3r}^YYc<e#hc0zSay#>JqY1Llxa?WbLpvhk5L7aIAx|dnVZeB~Hprmlbab%58E1sO;!)|Yu2y;|({jR^mRSSWlomp#=Q?4j){gv+OkvSam|0JfdRlXatH<S*hy4-HgD{#oHapwq>MY|^)oJZCk3AruoaBXe5}jMzHW*=?R$tYQYv6l5eL4`!Vp3qDZ@YbG>)LFc#0Q<r8NY|G0OYl^$MK-V0d(~o-RkTI5;+eX!|z<Kq`DSdfb_OVeoWBifzUiS*(xTDZ;QuE=VRS(=R;k+r_=amtOh(+`V<$FrPXThkHwVt%veWs_UzA$3r%dbVKNsbo6`TwKwajf@csLIIdGs($(O#?3KX1z5-OQTEVf%Cpr-J!Vq0Bggkfb<ox!Y+)*=Q2)u^yXgnxQ=@@(^dht-{VIowT{b1$aNxnN1a2)UykB^rD)H)zq|%(SM%=7S9glZ5;;a`oW}?m!)7e7ysTV@#mzxRz^fd-`%AAnv5aY|mprxzs*`6~=j50Ej&QIsTJ2-!LUiNm$vzL$x=|1hOM>J@?K+X63;UNZ@LE>=%bT7}5^jF!OHRZ6K4qjGo|c(aPbiri2d?I1vSdq?JV04z+-q%YG|ozo3ot@GR64$I8fka1y`8gyImf5l8X6g~of`PMiH=-~;UZZX|5b1aXpBd!;{}y@YV_#bCL7=Jp=2Y{%zSehEQngkgrYH2u^@XHE92fWfwA+6oy(KtC7LMZw5oma|$R^P(3kw5Q6)s$m!pK6ZT_cbI8Nl>DhXrlzy)MnOiwby;sXU&1;>*@tau$|=Ha-HiOSNP$#=g=qiDJ7G8C>g}m845V1cE0yBzA!lDbYyixRrCuy&x|J(X2r3{3I4X=ogn~CtH?dLa*L-EnRfVVsZ}6HZnP&<cl#Kn@A1Gk363|&Cvxc!M{7NdKR<C(Blr#ou8JABWfDlCf#OZscdgCZOY><4p3k;9txyI1+`d&LA4oH`cs8M5NE5k(z!a(r-^PXyO(ziXej}4ONOhR&Isn2u;#AyTNy&>ll-bz$){Czw43%o*HuBeP#YU#BVw_!>K_g>kNJs7dlv&-B$5wX9aROUtJfZ~Rm8@BNK>!V<LjNKzk?mcejCQVuqWOY^uWtmJxZL&V+D%;LGTYxS7&SU(rf>dDBrqnt<HfV%sK!fW>=9pix>F}Ra;4MjFLFpY62pQmMz6V6TebyTabp#wQmO!JPUdW2(E2l^=A&YR@_A{C}NE^f)HaHn+hUM;Y6u>G4c5~X>V!{oY38(GYb|ORGF<@zCe-kDp#Wp8b&1xP)ChPu)w1<(4s~8OqV4bA8katnCnNoRXGQ%TXOhCaJ<_hGR+jYfLr0zfiRA(Nc%;en^7n?ZnZ!Np#0Y)!|8F-GigO@!)-C@#DUTskj#^jKNKI>~5c7SS=pnZ@8l6AoG;)vz%rlEvZ!jbxV+nUIU%gH!HYWafYDem^j@^JuxwE+ChJ8ooo@CgiBh*3%JS>4p#$(^<^m&KhA#|p}h`WdTK#vO4h;O#rrab#}xvkuFln3f1o2<!5v^;GP~-eTfC7E<XcQ%!v#n|#u?0iV%=J1EuaNg$w~0)ke1mZug3c2>8<&d;f&lAQz^gS6{RXIKk*bOlVw;pKP^Ko&LWEoa`7#*o+ALgT&3hn;(?9j4A`R!j_E3paK5J58q;)Cxa+G0WrQz_|;I=QE;-1J?E6bTb^M&fMJOa$whZ-CVU8rv;D~L*WlvXR~92hfGjjsUn9qjH(g}|9NM_#*Uof0~GJr2}7#GtIla!5TU6a0ZZ_qXqUJ?Lo1dYUdP!Pl<<1(<(Xpu><r)gx&E~9v1Sa{WcvlZv@%$RArycuM)G5C6jaBI6FJ57Yk|OHWAG6)P2>9BVf@TwlHrU<PDYV@-u9DZV49(DWdFpd&)590<p|+IyqVZ`HS&j(ROtUR*pk#OZkw(&enHIXsUbWE3J2SwzeNx19%7_n%aeMP1P2cQr(W1sj3smbfo8gG(@8!qi<vnE-N<2(Dv~U+nbbv@2xT&XbQ{evgrv@!H`p_YVQ|kl!daCIF)7!C&d5?NF=X`b`iW@x+!osu+Snx3l$3oC!Cw1~WHE|x>vi3JJ+Co+w~H(oVGpXl8Sm5tC_=zVBX3X~o!j=X+Gpn&fPjO*6m@9JA@y#XnVPen6lQRQQx>BO-dDf_FB(fUr<!?kldYKu{<uw&JmzK8+RU4IDht)iBaA#CspgzI#6$59J)<p(cpNlH$4O<+IpRyG)!v9}>Cym)2*cIpIy=-f3%WYCPE6Ox@1~kVKtL*#a{*K0jYT@L<q;F7nHK5kaRjDZEgP{Zomh{c49ba*05kf`B)#MfOUOnvUgGN4I(hJ0k6`~3UP!>6%HmjrSr9c-;yNkfIx@5E5wp`w5yVrWDFNytJ;ygX`((IgkvuUIdS9-jH=W5+id9EiA5tjDnJ9!K%_9?o@6>+W6IU?hA=Dj{anFqc4rInz%{D$}Xb7O@us7?aTE?7cK(*4(nCYDYo900~wf*M_asQVAb@utdqG|u<0d>cLo*0DtdT%+9(TpgAcVp!Q2f9Eo2`Tc|$<5bJ6%ihwF?AI@JH?Q;6iFW$NUt#Pn6h@4TEtGeJcvzWkL?;Ot(XxXG6OF_js`ej`OR;PsWzn6b2K}2I%2ccEB(j}I6MBHA{x+VrT1vl9V-vm!uS(mkQf<@n~Tje$N{1A#+}Z;fV|rPs_A_6EtuZ(;uw>N3!+qj(y~7$+G1*ZcY_%p*fW<LIKi?7Z1@7&M7T@`6FZCZ)y-qs;2A@PD#yqIUL*=+g|s*4Lj#YyddDd(cgb7END~sb82r>){IlxGv@`iC)|3D(LC(pGQFxI-*%Uor7lL3~BK%=X7XuG=2gcXpI`5i;52w~`m*|km=@w{Hkwef{&M_m9W~ONYm&LtJ{REGux=cCC6EtjC2M{uHz6tC*xVMN>&dUbmq2OTz(+)LdwRZ%pDhw#n4Id*ooQZy&lUXMr_vI($A+(;Fyju8cBO`f*tk@0E-OWjq!I>44`&o`7fM<dgM-fyMfsa8uS$G1Qk&{2%OkFa6s-YaJOk0~=n9)^j9cwNM#mA$W|94+!mSxMTThR_}djvt<7LWJo{&&I5wIm|1tB*WqM@5Ygpeb@$bJ^C9-7fY40uN{1I1KVRckYQH)PBNP{e<*Sd8~=)BciH?0s5p@%Z*9{U5<l*wj{P3M`hAw0<F_oaQEcnP8Z(CFbTw(`w2V|28Yw~*r7`8c%e^X4~ZYLmd7en*Z_Ta^u|CtRtA|BEV+zNvoLJeUTh*+0AT&nV7j~z6xqRq&BefrT|p^ppJ(^UsZ>LUunes6f~#l0k7#uCRLk>D(cN)zjb(U7&Xy-k2Y&nGNaM+9j<F;rW%wHMk}8`u%<0+S+Ltk5AB5SsdP@3Iz`}yv?<()(ZgP(f6-A4inRu<WV5A8*c3Swa{yX-=xS!Ol{|t}+`EO5{0zQyC(kFU~2n3>l=p)Wr5ZCtL4c5)xaxtce*UF`p5P@b{>lmn=t|DtYQ`3bt9xPC3A4kH4(Z^&<%AN}o!9u$#+VIDLWe9a9hN4g#3j*#e(>ro<r++8VvTWz50xXr%GE0+RY*_J{^s?OL2{`%@vmhYp?5yl0LhU0%o|whr*qEIp`8^&Z=`)>sESCn?8v=&GlwL!}ctXVCQ*GmHA7WwW`RPnXH4R$#m=yUZeC2ecgbQOZ9(t}&(<j6ujzH)e;Qr<28zPZ*AxtV<3t=tQ<iM8&Ed%2dwhcZ(X69MrY;rZBT(1~ZJ4Ke)o5rRYzJR-r3uV2lVKU6JOAblsL$E=dareG)EHWEw@*c-RzNg^0%IVjR{*nh0D5rtd>q}0~Qec`f17;ajpEEQ-5HfeT!=atb&^55Bvy$JYsVI)ait{Hq@bl5Bas9fAp(m60A=9ilTKCn#fdJwxRJ>k@##jOE6c}Rk`e}{qp&@#!t>^`<V{m{C{n3-XvdAnQKUH{*UpY0B@}lLnMNc#0ujAzjmaSn+N9G)waH|7mKVi>?)m+BwQKHDPqvqTQsiH9;KJqji$3NT^7o@|8Q^4NzrPWwdMMT5RFKZwIQ}GOq^N3u5=bW6X%@eE}pHRKzB4+7yku?*y#}zMo^Wto>wX#-?W8&R}raJZ|cLEFq6}y8G`Z5#eqJ#dfqF-b(&VH<%tGTr@q;j+<CYE90J&Jb03RcBexHUPA#l96Mcs+!h%rvoDVuxp&A>gzPAuN>D?P&kkneUuj!0rJi7Wd3|W?S=5>{C5aR>L^a484(EU}=;%ma~Kq3o)_4WE1(lvy3Vk#_-A7ZFJMF5lQC+2LJGi<*G8!$`<p;T%2;33m3Q6rIVGgWDt&$B7#1G`298j*jdHAW+P%(xY)sNg*_!Ln8$`XP+@;G?WNgfxv>F-4l#v&hH#?;vX+41BYsZf7;5t71FhPXFq|uirzp+EqSiQfeCR-NJQq3VOf)c^;xOABPO-CNSFXzIQub2@6FlLtTU_3>7RF!!uln^aPyRoLzC#R>wJ`qtABVm>=eQHw@&s7jQ2}$ioXC?~Hu1fVuyFD$1f;e*D0CLT*rT2Jo=h#M=sXJM@4)eHubV!yfm`3Sl+qb4EG6n}!r7v$0BzV~@v?IwWb(ioltuTR1;=ihysQr&Ul91AJSHAd!&Yd_&vXt97*ujA_+CZ#K|#hi-=DI?#<<TQ6bB*T)K5Z>lR%OY!e<IP6@xq8e_|Y$rN(J!a%W-NG79^ZJ8(#uRG$#c(A~Jn_lSTAH47T`k^g?nbW9REI=!~(ufC24IF?#qE=Ksl+H&S82dX7iUZzc_6;W&ZxhqzMJqOGVn9sKuQE>QMWs;2hM2iOuvFSM2$6ozK=Gqf4mO2;2Vi~T3Z5Ni{cF09cJ}_xukh%_7x=tjCLori0;U?6}syh$Hkrfy2zMek^ez0UN*pvm}cl<xTq&jjz&W|`g=qg`AfwVJ)uH<zD;L2Bi7B@TWp>fN5Fh{|()L>Z8VDW<E6Lj>k{iZ=o7HmQo<zs_z=%~M=4??qM5662JSQJC2J2+=OFC9@!x=IX&8)xVL@I1p>5eHPTN&m(m&UP2#7w2ay_V9IvyUxi$*GQQ<pjl8lcYG>aGLE{YteaPynATxBHq^wgV1P~JaCfH0UQ2!i*lR`kq<)7$tu5)2zhfxJM?Px1IhzJtwVxK&df%|+V`RgC<sYk)yJ-)*NQtc;NUHRn&GNFGDmm!{{`vHq@*<|4D~9M5v(do`kF0Vb5j^yAxV7AkbM)Gk!$)jlXR8Hxe+;CFLWbHLPNvyLdf1bGIivTgs4P4cjeQ*P<N4gyVTzrRw&l6e*qg|?@t>n6FqYFa7UMR=sKgQ8HW&u51lnOHvex5?M*B`yS*E6$_H_JJy0Fck%c*^jS%KzJPa0+4ie|C;)j7$``#h!L6>LbiPP}|$Dhbs%bhuQGe4yrCo<PRuWm<=eR?hx4Eb6MJ)v|XeXK?L9$mOUE&wfv|vj5HDE<4#cE1U9X*sgP;eh*oEvbJe>=!b}|uvd6FQ3wEq!w~Me2^-#=-2%-KTi-Iw!y6$!iCU;Dh{`4>O#2cWcz2M`#H9(YJ6C$Eec9U`?|T35HPNFh$b&6RWe?51dM}jm({^3nwr@HIQyxq1^xyu)wDR)Wl@*gptu~z!W2rQil`0#YCOf`NI;O!e_jn(-vov;xm}X%wFI#?3{xS9u!~zwQx;cknL!)sl#fk-VoKeX0&tmi28<OlC*#7mi^O)F+;jdY=i0iv}CP(g(HgU{2Cn8R)?aH_A5YB{9Id$l-7m|ma5a_&#Fk_=w<uexIG@B}79}Q`1Au`%p!-`EOPcO}(<J5ueV_b2l{%88DwRUu@F=Fi79({m0`jeJeM9pT>25P=8yd)48resHihO>jBgB7&M7_t}xA!ss6eb4@FadDE^Q8q9<Numq&0Ixhv#!F#W%@QdhpT766^Z9?^P4xM_&-q=>e?N^Z=hu-4$dB<mUlI>q#pjP&W`_Ku%-{Mu{f946a@elje!PD&Y-G{@`Dv6p<^Hap7MPB%dIY7`EVwn}?)aUFzuda;^rVBZ&b+eLpW1aT=NrF!^pbN|?e!%7^kGShGw(S+)soJOz5TR|*q+~!^Qz-<0zHX)mBXVu{Lm6?FmlT5XqPfNCY$TGp150ovV}Plj#Yn}!p&0(<EJUrk!Sn)HDSZ&qx15qCw>oZ{$xzD`tNAC(lU6x{bbL6^q|xIr7)iVx!QhVo_C*kxBG?j|LN;;!lJ|0o>QjUaZ+bMuh51BG@g!1(k4Nn<V*S4nP8#iQbDd~u4qsGPS2=Fzj-Q+iW94-iAA|r`o$fkg(kwc4wD%(y-Q1B+FLwjow1*1*aD~_36n!=OBrCp2v<c#Hjz3(7;8<ns=~51GFJ7gH(67Vfwe;EdakRJH{OmnPw1!Oiz<fmM+y*%DpH4-vX(RzLqBgZ_-Rc<aiQN1Kbt?T6#9y9fW_iFt_I&`d`LAlKE0)sDV^*tD|TIRpXrvLQ6^kz)KGZTpIW41XYodjQl-me#bw4G2kVI1oX}fr+^_HIgrv5rQ!`jWQhU}n*fqLVuu;H*N@fuSe1R>(>3S!w^StUi?qd+4Ii&_3#xA!=KvgDTGFU52=7>-2y|CSRh5+x6>TD$LsC~=XC*NuPP$>UCee+R#=e`h_o$=xA+YV07zehG9pPq;TFLvHl!&a8>ywG#*{os1zO3xa1^o(y-UY*u@=8i{bN&K9$#)SIS>>oOp^Jwk+&(FBy?|M9I`Ruex3w0cB>Pi}*f1NPZcKvK|M^`7j(+*!Pb#NRPoWr>zv3YWOM43$r@J^1;rdln*j+9x?&xR#vW*Fi4tb<D4PfM=aj;NI0k$&~DAU)#q^xdkwGp9c?@cijb%Ima4b51WMPyK0M|IF-u9Jc<d^<YVXY7u!SouqvFs`Be+)%j%Rl#H`_1mt<~^(aBfxmhyWC>J~>TwWlmRd1yb0Z-qouthdpEc5(28J6XQisUo`7mGqU9sE`EY-E&V%4*D4CvuGrfR30Uziys1!6VyW$>pOY{rtSg)zR^PKI5CB212#JSkggpSLK09L9cI$ovGbX1Ww9a4TM64DTdRe&m)PNQ&UH1Q~_Vijr5j_`E)OA;e9SwWpq5%SECWDtRkoAPQIhu42ItmyF^4~fF<_V&lEZ-i!>fB|L2qDhzmF1J|Xf<41W0Fsnu_u%3S16W%806rAN=`P<$&DqB=;845y*@lck-5nREoT0%lJ~1!(i@c61Sy!Wp_w+t-AK|C@hOT_msSC0bpjP4#wrhpHx%j@lqKmE@gZ>{649dYYgVIUSvH(yh)%5izbP1)Y+oC95XUHRy~E;dIbbYSuhX{wnQJX7YTlFT2&2lfa+1vK7{O@?_X_Px%8Uv`YQUinh{w27gM$m=1m1@P@wCn<p-wyKT^k74yE&_){7uzs_^l_*7iyN?}r2lPl{&#W84z;Lrl4b2=?AZ{@RzN_U>Gm2WP-Q|z0!PMq6so;04GRo%0wLQ=gQ-wBg`y>9G_JBp9CPw!by_4btpOXZD_)OW!j^-P{gl)s|__`FM{cyULiOX!NT=G7)7y?JEMQI*e?Vo<6&cXTz+ucP^C>x`70S#IX<d<PKcy?@H2AqAeBvLi<#x8!IMifUzdT}7EqzT-{nv!sJK)ksTo%GC3)>DG7KS0{}$-0e4C(ipKf)Io(Q=~sqRZB_U5U5-GuYjx7-D=Eh(Jgyujd21!}hZ!>|$du{V&#-Dk0X!0^z4waek{&RSXJ&H#B$w&;x|)$Az4@-p!;z{HN_`Z&_o|h$S1H%k{`tA%BOR3#=!!7OvBEs#jY`pT6UGN-9Bu`Ok)x2-*7J&%u3pRLD~`n8X@$F^h^IOX6vq@#!?><kB3@243e6L0kyV%{lpS37N^RO!Rv)QMUKLe%sBjuRrDmcaOEIzXPYQ_dG~&~z)G^N#MAMd*zkAG3^fnVg<y!7`xpHX4gi`L*qkNJBUrFIBp^B1v@?$PnO4M`JG1N(^oKGsBsKrh_@$sGCR9fD+Vk^m0Gr~OM!+VAktMbfZJcZQTCu*wtBoFo1vq>}<=i%2p1#K-RV5-8wBvT{)37NX~H1)I=qLJ7>(n&?7iCkwc*sQQHcsHpK%Ft;eCkbt*#6wO`w>|fI%Ln!N(zD-@8MSw*LqtobkP_rE&-)IffK*!nVVaCm<Ax4`hKA=9o|)s0sU{y$^B$nL-m=#(u5`Yngw&CcMC+{;<)TJL+Nq`&%}hhqNhd16<Da~wv8J6qfOpT<{Rva*bH{_`2|!m?ZV7u({<mW5eUXwpFG?`${y^U(NvEH6f|tTDf9Ea5OPWuKjVC@h151;dr<yrU)Tyq-{>DOulG&rIYSx*%M(5Yhj0xeM5LGElN=41QZS<)3D!pXF`KFCB%~og{>ra4+6%APBZza@EhF1|(9@e4H541pK=e*I$K@HUoUz*mLrFxPG>(gsnpH_Y0zy&4NZsm?j$FCErS_2`VUs-8Jm|*MrWb0`CRv~SiG+X>vI>66<#5g;WTsqH^cjS4vjh=eSs@4yhQHpQ`tcCXT#xScP1BGIZ7_d(Hst<VBp<6HnI&jrawW$5Q(ZwaLX)J2H1g$Zlcmy9Y!o4@5nbAs@p@+7sSD}B^ygE{X_l{8bdG(WRmiK4PO*&j?b*H|`GOawSTKS${gqgpiG<d2?O4Q|C@kr<+m?g-xrb74<7ka56z**qY63)-(%+W^q%5!wB?x2It2oNox%^UiRh_%{*fb@C<>k6!!JbA@>g_T+)$<Q5%c7~yxg>wS%oRJO=m(}!HLHcUugt@G^x=R2oA9&1C;6zeWHmKwze~TC6^c(4NDuB@G1?RUH?9jr{ZY(>|rZoH7Igvf3Wr_rFt!gz<jfdt&v$I%4V``eGNj%J$@+zAwvoRl;@u;01<zvR0rhFrMlO|D`L+m?=I?t?R7N%%}U}FkOa=Hij^Jd>%xfgQ9pM}mQyq|rbbbg)8`iN>y<n1Q~woJlGodX`b;%lekvHk2)DDYR(PqF(Xb8K1h)8?aOS?k3$N4N5JRL;&Y_qYQ1^%AG9$juwi6#MzsuIX^1hjWBpoHAlSM7M~6V~_o&Qbvb#8&Y^I$*NMwx8ihsCxnM@m3P!U#c-dU%IsDFn4uM=M^`*M-!-o%oNtb_>25k_LV^iUS0m_y72xxB^Rx5jY13V!BYWwcX`h4~<{J2A?Uw(YD`L=_Oj4Ud($z`JX~JEge}AK_UtgU!Pm_)kq;a#R?5Q9VNlmqPPS$CL$}M^WGieR(UF#P+=G<H{wNzb#oe`oZ{GP(En8qu;2vgTOZSDxqETc)9PM&I(5vAz}=xLO+(xoz>j9d=m^)qQ%`lUMxg&H8g9z0L&^-6syEsY8KE$R9CN<%njcB@_-!|7A~h*O(u>et-&s`)$3;5i%B&s|@rYPZ&Pb?fU0dA%L+#j`$cD8%V>l13!Wyx*}=ux~mEb7nee2Y!>*@~XwCBu+ZklW8GU)P>hK&V)zLq(Ys4<Emvl9+cV4GNb;gTOfND>u(8GJ<n7tc3)8nPqt27@%G62Q_FQJMg93|&^qWFN?CiIYHI^XtCf9Na)y4aKFra8?(O6DJ|xx(`GxfC8ijCFBKZ}eH1+o8iDFxpO1o#6l8`FTRUMyHt|K)=wv`A|->vUEWS{qpn!fYGpL!;FRE{KP*_^TLmJA+oMOu)^*6P&)v|aRMZ&wQ%S%Q)oBP9q@-rA3TojcW%p#D_bQc{kb<kyv+NXQmf_!jFbiE{H$qO2>cpArtfVmXpQu3p)_Lh`7_nEpn2)}LhU`pOeIG-GU{jy(8j9hh-TlGRr|)_XCaV|CbT!A(o2tfxu#ptEV6c*Y_tyJvPX)L4u`(YBP*0L}8L7d?lE^B9&{Oys-aUB+LH#juh~Yh5!w8vt-IW6C#<763mrG?a`ph+#&t)VMhHlhYW7hEdMU#z=2SsT`+}#>>*`))jA^tKv8NnLP1aS10RO0S*-uM>LMp*nJGlsJykkD~YcR1*w|fd-_WCGS0|#g8SK9wF0Ou13~1M2;<DM{6vYY%tZ*NW*A3S43!96rQVFi)boow3UMy(^Q{wkis$rqo6^tI=J5#bt92rVbhP{KaoRQ9j}L`oubgu??7E0wCn=g2oQ8zIKJ`TQKTn8KrpIXspx{G&X0UR7Wa-e11P9R^K{O;e$8gwt`_1|D+bXNY=Ilv{7G40B^qr)@i6@@<yQPHuxgu$PQ{VMWi|(KAq=}8w?lG|)%PBjtQ(KZx*rMS`Vz>#NrZs5_ekK+1G(Ih7YNzwm@RYVbPT%Fk@}ZvRUo1jM^JX9Qygk&LPpm(VA2b)quX!}1sU;8n(w(ZS6Z>hJKDc2PwuXsMv;EVY@oYA|KU+!Xc~gxW!>~!}s&`$_ebTAkJT`G<{y6g&Gi|%u*N$uF?V)E=p-i`_BX#tqx&g)roS`x`17R<9GE4COCA+al;@S}*JF8%0M)JXWIA>t0y-lTz9df0*64!aAwlCC-R;wPPvk6Y?n%-2$7+L$N{*JfKGjFnMd!9IZzS#)VGoY^hQeW{6JF8Pt9P&jeXb$tFv$0&Jbg~H4bSK|rao;)WEDUi+VIrC;Z!4WF&CzDML#g~ae+q?N<<sh>);Z>2MefFaMk2h;`&=@PJDZfm@OM1BF>wF%oOm`!2Mb)D#ZB#d&go~>Z>o<?%91!Gn<u4kv{YM!&olPmuX?Ia>zD56yNQhhe;Oy)Ri&*t28B*2O4-a%c7CTj?)^t-b7jj3md)9NmIPe%FM8ef)e$cUbcyhZMZ~GUC7H*4zd7U0N!xb2-WY2ju4Is*U;FRX=|}5v4Cg-6d-XAxD$a4Tqq_6&`E}ydsEB7_ybmn3`Nf#U8kw~E#h&Q7TGBw)(CW$wMkB~Nong@(AIb4`>WuT<mRjM$aO9NSl9a?1DQDKKYB{U>JXcBwd5s*NRQ%w9oi>jPJI96^LspC;j0-J?Nbc*oQhM4X?s@F*6#vCs`IMS<WZ1;oWc$tbQ~BHQWs#+mI?tBbl~;Z>@m%~O7#lD=MRk<ry{N+xrN~T%k$*|+S*K56g}<~WasK_m$1k;X-(TDbjbUNI@wm~PM(>AS13!7Bl(DB%fuDd#u-Bi@%^y|5>Ff$h>E=>7BSoh^Y_`pzr)!WMmFxM6v2#h=(fv)(N&@31cQk6PjuLYI`kQsEdQ@AP-F58VrW)<Ea@BZKSrxmlRoT%(F@RJhoPb_RR{7%Bq7qgH%V=!-A`*TSc1N;UD%3LK6IooVN2W-ot3Yp_h6G1p!WH-FH0@~Cb68o>GdwOR6m@=pe5)ig1}+b<?u<{YXJ_ZfRpzqk%PI9=^p~E^npoGDniG$QZFW7GWJ!TN@&0f*Ji4_sG&HtpH3~?fLvd5@*oD>b_S@>?oMkBWPwjEbu88Gw>3(aotUN+z+zjI<sI9?yp8&bDB^>t4H%|sySfO9%YUyg6tMeDpQ;O%g24ILR>~gncgF;c5iUBJ*o@o+}?<vfB_v_gCb?&^5ow(+?nz|y5EmKxW)y}lMq~oULC9ZzcGW|^b1S4R5t3eOP*a}yzgk!Ebifc<~aiqXLgXM01wtmW$b5yxHVX7tIzFcwEo;j*D^Pulem>TpTSN&X}G~zmW(2~t&|AVwjp>dcBH?L01i1-GnS{Y`=UaseNN2S1XW#o?-bfvU(a?0Cp=JqtoEkOjfuCkHnIrn}_Yjgh2{nMf&f2U9EBLwV6Q0X8&!!ew64Dz67mAA;dt~&AcjDhe_j(fRbp1<nYUq73+7vvW)Jomfu^AUQA`3$mKeIE7_C$C#dyWirD!aNhTjlH2Hhwqnsb|i|POYA$YH?NNDQK}`@PCO1p0#G50anq>~_*Pe}Pg5HDZbi9Rs<ar$JOrS0ZiWC2a!jC(K=dSPpWz?p7h5aB%-6QA+{L3^OKJiQPHZKYWfO{Qzltns-@Hm^^OfrzwN}cGq*z0-8lhZC$>UqKc@%1^!#yVr+$o+4FrCTi#hLJ&VS;JPO$!Q-Qthjf-=XB8qPZn2E&SP%lr*kX5K$MUbZSGCljb$cQ(-d?<XlU8`_nIp>T!i;yHnf8a?vwZ3YvM4MbXB%<`nAQnF(fw7X7Dq!L^1hREwu%u6I6bJ#$OsOiQgY(SuPaiYLCOy=*3go;+g+%bzBx?bTFzOVPvc%w|?^iAleuo%NnQb+GMn+wM@0)Ya?$;K`z<swajX#<)8ts*F^VDVoh1Im81Eb*>${s&0+#$!YcF(x|f;JP?~<mCHm9e;bcyY}j8uQk87n#c26>Q*~gFTxG#)8v;h9hrMl|7^|>~Xrbqse{N7Ep=FT@X6sgRP-~e?+5D3>F%Vo%_RvnM8Zy88jL~>7nPHl&c7=NvC%XK}4@&o&C8LBo^JHAi$K!zp<AsM_se;>U`;tT2oL;?JGl!@XL~oatRuV|a&SjRSrIv_@k|sD6U00z;yweeN)r*tK^!;c_VGh={biPzY3)zCIR;}W0tJIb~4OPFU`q`A(^PzTZ^%`1i&p;K_@(Kb)lKr8`fA}Ly>QcX))1KFik{OIlYWY*e#+*N^wf=nX>y?%MTcXqGPPyw(^jNLIZY_nW58tZH=AhxUGlZ$tqWqvvgu(i2dC}b<WHWC#e7rNN!DGnu7@`TDuNVsyfyT1&vuhcRZbZ^Yj>1Ie$Qk3M$E;AzbX777Qr5gi_iSazTp><J21_cTeZ7(iJ5;)DE$X|fshy}gHiLm?Q5(zS$D83=KV`<MRhN=0HA^c%s@KO&IG3p`H9X&Bo{c2kxi-U!(zh~Ha3ElOR*N=NnqOsM=4FY;i!Al0<&1aVi9d@5lAe>ql$b*6iltbOVyk!}F4@K}_F{ddg@iM1&(U%bLW>(uYVCbS{W6R4>`0P9tUSloFWWOp;GnH9KV?qC49yb^%>{ER;+YveNi{cQZt}$32*;|Lsc`Rhty*)^!yE{Ib<<sx{r<<IQP-2HLy2h)?l&|eDnSa^aul2R$JR}lFUk8|d2Mf`pqk!_5a?a3Hsu?v89n->mOo(<$s3W#?uHF`a}AGj$m-eC!={Qbu$;0x3;a)VL$5hqBwD^+o|q=vn1|GL3oeyQcVb*_ia_=Oj+Q<A_|7-_b93)cFgA-%JZ!Mg@^l5{Xf^jz7!mF0d1J&I1nPhshCWw7!+lCEMX`i=mL}hNBdj5Y%o6y{1Cp$KZG~dc;F-jNm4NM1ih&mRipQ`6ew~V}!yZ!%hFLVAZpR|a7DlWRvfto~qIDP$5sx}@m}U&BVSF_w&cwB4!OtX`0mE~521k~2R!&H@O&gQ-txV3Z6)c&ujhkzEVTe3=NX0<n(O_nEBXX@0cc73du9LZMu9efw<mk63gYl{PN!H+qJcT8QPC0zkOI>m{094uTXySAT2%X2nn0X++E0J4l|8!RSE!&cXz0C!^f{m6c$pu8EYs`-~Fs+H#zRYR4Jh>x3Y&Tk`LxINHx>KsQ5wXbPMY(k+Q2Ea1HZ8X#*&5o&Jlcs$+BG*@ypc7hx>bp#366Lq#r=FWC+)*Sx2wSoZr(Pp8#V_cIowc*Ia*mlB5sN_-=cGkd?PwEf=YrVq?M$Ez?_r;TG|?Fg-?oGi@n$nkk|+r=A_HM9kEwxs^1~KYD+2WNCKV;0u1);xf0Q)Mkylo^8E8fiJn)yw(1wYoVhU69k-L|hccei(u_s&`~<bkpxhq*_U?Wgt%chxpOnG))Y2)shHfa59$8ftyx)kzlB^TkbENAv$30d9bu~ZvE1_=FP*tdJ^ye0wJm7|e7Qa=rR{Z2OE2~snF0?Y_y`B$OUoD5OOGe%rYsbFjg=LnQYc4Z;d6t3K=5lju?ULJfarKSydNKRbifU*~TML9f44QQ`udemjM%C(>-2h@fS3;Y>Wu(Sdtx%bhFk12ph_wEI%k<;)=c;*b#TGN{?v7q!+f9IpEhqv*YTv`w%)y+(dQ1;t^4kJ3g?suK(y(0>;}rIwV)$-Y7_u8xQ(7Vj>>o`T{A8zYv=o!EZHP2Yc42CYc~Z=EyLnkGL3exxqxG|qA%?F%O&pr&)o#l%6zwpg(cKw_t^{Zc0c@0iwrHvf&L&a>H&!GFo!Fb-B8PU6LpyAIMdM(d?ImpXGHu_CJ?gS~IF`P{fNPaus+as}PPQm!mAS-E7NbqT@)KRl6KdXRhF({4tgLy5)j2V5?;!KW%G=B#e>-k#N~NX*^}2(tUCY!fs|6*@9%IO}Q6-Qpt96=e{AR?y9o`OfwmG~QofD7M`1bq-R3+hSqO*E4?d)x?+0*K>j0?*KavP2E3CQ+MtX3nI<0}St9fRfkC7*gAx9b{;&U=;UY`c(cOB}ZbIvcSkNLv$+WdyOIg+ghGkIL$Q<}*ZMd#>pyfNH&1Eq&-oJQh7zjKGCnWoYXDwvFl<mgO0WrK?QnY|m#5txHgB;<%LQSc&5btt}VF1*E+|tT5l5VG7k%IvELt<NDbX&pws`%=d$HNo%<n?@W+ZX<V5y#tUsmf8Z`<+7sMGocl`PZcnUM@%03L8J7gwz8Bnm6S5WF%f@lPv_uPH#Hemf<QAP=V6P$R$F=DeB5=1QfGbqD|3PO>p}a|F2*Q0XxI2D6+tu=Wr3@Fw`(#=K=YCLcH%RLq02TT4fNT{X4CRxgh`?R9tR1Atv+kAPUA+mWJFcxUq|8n}rg-bw@d@KC^IkoMffXjE`iRYWX~G(0g)I1)LkCOB#@`5#6-&Bp3cz$PJnu}p7eQP1rF$86>g9R+C3t&)q$_z|QM}LPdCMhu`Bjrq#25%t!FV7A(6Og`5*;PU!8i0Ec<ZHmdA5`1#fHn4$k>RA+g(BT+S9=fy4Sp~Q~eqdHU6qpC2_!u?e`h^+Xcg`QO?UJ6!xMVS26-B<B_Z`{ARnQ4Y|8o7>>zY%=I@OWzt}>iQhNO^0552Ex27VJT7p<&NYfLV2NsjGZTf?CT3<<Wl*Q$n3w7um+{?UTb{_Yq0th>Z?g9d)|IVqpF}LaS7h%;^_JvkX^|LE1!&rBCikqsRRwj}6pEF4$kS^o%ra7tAR=3>kjQL(Us@Y0;wLa$?2SQm1J4CvqdwP%17D^c*A(-K;^UX$=N{JTDkc{ZR_-Ls9Y-ei*B()^j{t{#RjwWVut{_IpyHmWvx?{qa9F=e^1u+gRHqMWbl#qXqN}%oy+dzv{x`H!5++sd38;9Q<nj_ui;j;Ncr{?|u%|RaV2f#mFp?HF(A+OcOq%v(hv&`9Yns^=cbX&^NkAoF!9ssVASOq-lGZDr(BLmRpYY)s2yY1+$n^s!Di=O^5+W9QTodyZ*gOBk!SQ4P_6k@*r<?c9al;gPoFK8#*>Uk;z}}reFu!!?xtLqK=<plJ@tZiZK;m^_;pd{tgjX)STaEepO+mja(>VhqcIQGk2!s7l-t`w%7HGT@<rVPLFUosS<rU~~pu9qS6Ip!%K(@v0Qp|tAUSQ$Cb%hP@3-4CJyM|)90-DWGw!$>WM5+x0kDH?sh^%4m8i2KNT|m_*%0(cqX#xSNHB*KibSVk%KE_!C-i7!O>T9M-m}{cL`feu_ix4Yft`f-wldTuf6((y$wg<FWFM`$Y)oak!Y@*;@aNU-;F6ohq>bQ1-y+U$H%MG)Z0J;3D<`rhuzkcc5)x(nkG6y~O_PtX^iRsGG#Jw6dS}D*jM+*nS=at#?pi=^S^%NcTOMX{sK)d)P`HS$r|A2OPVy~!5Qkixta;SXcP9_A`?&NWsxl}Jpwe*TZd*VI&D|kw%Y9$pnLJW#>{zP-Wo}{*f=`4JlA~aQ%%$ez#qLYiJ{cDNG_H<m-G&nQA@^*`{tT&t<jhLgc<?Y#@*4W+z9c3(OxKT9i4zg7+0fAmTGh?7}pn6y^un&3CJyX=+9l%EVY79I0dl9vOf}Ya9Pc-9s(L?TB23?@=?Hb~5d+@fe=2km!H+JxbojQTuw*Caz35I8~S2%J{P4ac~vBxqNXiChg^$ij=;KgMq*_dqNldmS+RxicL_T+0(=iY>2sbZ+P?jnXI@Ndl0-f(__s$2Y9k)V+ozN8M(tjsP_C8K;eY!k<pIIJ+$k_f24=bpSTUz+)*gt=oB2l^#o*&!r1R3B`<jqS4L!q7IHXQV?7Ahl`tARt-N;u2eiWUYsbj1?UlsWi#@CJPIt7i8?RhnkiwEO&y8ouO`7Nd$u*={rY2CpwYomthIf<{MYauyrMou_Yi^UGQQHPL_b8)O+By-Uq4DnyrFrDa$kHU$?xX2mZWg=z8~>jXX>w+e!_qS$wj(C0{EXw*5t7K~L>`MWpRa=M-}0(bN5fq@wOzBvx4L)g|hO!fIJUA_SRU{e8E-Va-HtN>(87>bi2oamn5%U2+(pt-%eum=ZUZJQ>%CnVpe&VOU*tgiDwv%i?GTBDtyH<-O&fI<qa8z;Tn2opvWyV>iI7HL<^t&eJYH%W8+;6f&zj_o^o{t9kPi$gCVm$;ng?iGm4|`)7$Kl8qv1naRGFre(T1FHJk*%3-ev(QNIVvoqJ%dPVq2U?>QHR&96$Kr8&!dIRlZ)c|Pi5eF^!4M<kltd?+0Co%zA!IX;CHy68trkZy$M&mbIC09dmvz|@7qWbf@sVjfhOxF9n1LI~hkTZ?&z*~VcZR1S#rT~}<47<~pQ4?fV6Osi^GZG0F3t+lhVzI!kUa=My`+=!os^D6hKL|CgiMRn;fp|U_eI?9N6Mg0F=Y~>7ptc5DYeIBN%f&1~=7i`z2~VE(kyzjx;O)+|2+ypE1q$CaPT2gNL9(|7R_2twM$R0jQZ+M7-M<*(yNv!B9L3I-aMhCpwXs5NrwlBPkU9g4+628orVz_^@x{l_B!~qv3NCC3YXTk`sS`lEqE?vsYW`_M<Dcf6l5kYs<+Akw)#bKXf}C`rkWCm|v#ugvck<4#uA(DnvYDus&MI&5cKxzCE)|Oc3U&E$n^Z(k4pvuBR)S(ENk@u`-B~E&NXz9tMYtxf3l(cp8TOR7$Ndid*H<D`dw!?Fe3Nn%2MgESlXn*H`f;%BKAREB<zV&p$H*d0oR%F_>~jg-ei_*jG_4y%HHqq-3bCxWTqrYkKl}`yl{mfaA(ne4O$)UQ1!;0wzsg^_Rdsk9rwCU!t7^8^Y~~2=)-Ei>v(_X^mx<CKQ4uGrhaeD9x<+(p)2+!^T7W#^uf(kWoAME{AgWX;+at*RapOyV)?)AdM|>^C7m}H!i+#ygrMz95_8;lopWlFG?lwe}mF?&cs=p_gYV)NnV^H2kkjtiG*WWPFm)!LgR}F6m=3w93g+oYq@kOj_4f53@eTAohCVF=U%S&498=+jfbp<EtUpuZ;e-e_<rCaMC)>U;8%(3ZKv#wevm7T_AUEiK=AH=ghe^^&M9eQO{bgR76?4(=!WnJeEKa1%m(9ZwbU2JSQ*0O<z_Ekr$28m={ciCtDX0ogJviU=@)<8c+ql#S}*R(Hfon;p%l2xnStX&~JRYbym3U5D&{>a?-z2?3<zY`}5B-Hae#aZ%7-@X|N0P7zfb_PzQiyahdwMlE(Y({n*ysmlzwwMHyanq_TiorxGzqsRPogm*!z^-_9L&0^6dDwReN0Io|Z7kjV2xV5VO4ylV@fg;Qgh=?^Cc>}7Z<nIw%2w6Pa7G%++S<Ctm6=*5$;#`Ii`Yur>R5p72zzLmQ0K%?kGNqoc$rXN&Q*kNLblwV;IsXrvrMsKS5=s8y-)Uqare(i>~rB*o~;`qd&t^Wg}&*(0A)wmu9s^wO~S^-ZDs9!ubzN*(bX|~G(*cLM7Ua#xVm~Td&~0~?5*u4=Vfo_wW;Kr9b_zl4;gyc{+>k>p|~UVJTbwv3*sRIPVQXXRuHW>mTQ=M8osT@Lv5}t+_v6lEC<zqXdU{SyQ*4yf(LjLz7<ki63i{{4Rb^cEx=s%W~b9BFn0w~D=ZfHwxpG)-yDhJV%zO!LUC)72moaIwx>NQ_Uzv?p|RyUKwg2dddKyNXF7ck>r)9gW4bdzU?5q=(l3}>VvkkOE{0ZyS_S6zgm!^|2`OOT<xr~Qd!5dD!DGtCp~wq2-#Yeb?m~l%@LsGD4g0cZJ$CH48t7dagWTWkzp!ub0W2HZof&2ehs&l#1m*S%=DvXi-_|4lbx&H>vhHQrmtE?W&WerNmJ1072<-fc<JiHR2(=v_`a28)+jdv5uQ1+(eW6o&g22Lw1NPmH&$Ni}-hE-;h{0j<jAcC6ACoo#y?(O<GQ2O|Tl1Mv_!X0Iz)(Sqt|R^0ab;+-r*IU^TN7dx-rEB9HM9$uJ1?}04gPa6UBugaF<q9~+QoE%cE`nZ;YwDZxIuTeL~+MuZ-;EB!kkL?c|D-r=Vx%YUP`wli3=Kl)t9=CnO!lRm)Tv(^Xjb?5P|tx=-woc&Bfkii|4JE?uC?<aD^s-@Ga}IzKmcy2X1+ns5xE&mIO^Y6`xrGcwRHpJ$POdz9R_UCO>tzn8K8-CeVvrc-ZJHn~4WNYb-)FQtzdzt0Ytb#cLCDmO>~K4_6|5doaCzYlSVHG^XbbYx6*QE0y;#yp($hgqIwwKz1-hS4Drc>rVD{B*WSg+QoHnT!o3;{_x`u;bp*o0!T65+Y(zA(7Uq%Xg~MOXGjGhzAa#1-{}|jZ3(bbG}uI$XkNiAzca~O(Y*b#y)BH8&Bs3BW<|Lr7K2UVXQ64^<#$&oCTyV^b}pCZZSkGCfEr5D)F54B%ybX#f#k~oQhaqT_5$_?lPk=>#uafn&Y7q;%j~x5QVUv;zn2Nd(kpB<#W}CEP9#qPt#_DUli%u6n~~oj#n6%8%LJOjwQm^6U6H*SiN&3uN1G|bkWAX|2tZh8YuThpNU&VR)WC(eaAD)pOV76b_sKP>9C6m5hy8lLys((zWP;zz5{nQnK_vTrz29|3xD4Wn$Zbgo!_tWTT}k@BANO0$;hOu^cTdv1B7OU%a;N#$;Bc|FoA=FS4mWsV$Xa4=m+ftr7slMK=QCJaQugjk^R8r<>o9riFi*?#osaD;N#%;qt;zb47O}nivb{42T4E*z{o`<J61$>#KkgSU3C{TDs9)B$ZPUuW;um+!+EQllwq|t2QHwdfr0+*Rm7saw%l+;oVd0NqrN+wmplcli=^%Bc7fHW}-X~Md9bZ8lb7x*6vR^`2gcg)izufOiN(*L7#O`yio}_tUCq+!|OZu)$>^2j^!S;$VPVRSB=Qil!V(NH|<bGH3!WvX03)|&)>33hx9a)}o88KrRV-g@~6z+2#Ili$gAM?BDiZk^(N^z|uXwkEVoty;QYbOkHYl1#CldhF3mCOCM%i4;adP7&#<W3HV%4K_JOyLa4a<wkoTLUFCIoy&#mgAfDC)K8XpX)|tWXfcsyHitT&VlA^tr;F#<ng7BHGwK06O2)BPnTA*;l3!HmJNFPreZ?x={>u5@0%2%fV(H4JF$k~`v$O?k&X241j-8xYN%13q?q5<gw8zYp1~XXPK~MPx-(2#oPwP}0Tb-7tV5bW^%+l==K>_h?E$l9tE0cGpRG#)KbH`0LDQFP<ul)u&MJ7iWo>G1JrnfR{JJDDjJIWvNHf9LKdf|(CbF8mM+H926||_EvX@bI5WM!-)zeRxGC$*)$l(#iDe@Qil>*PY78!imUvx3yz(FCKsk1vM5eq<;?XIvOhAt<}o^JTtXkrEJv}Z~GlLq@Hi7G_<FB&XpFSDIY^M~-3NHM=m@CJ=zD)`L~FGI{0*tk|*gmnZCh_&4E{&G;y$&{mR!~MrRgvQ&FA`gC=8Md3KapfAAuznikO~zO)F(90x@*C+Wt(kKF;BD1SI8F;7Stm60)GI|9U-g*zi{TPkYDgKXA9TE~`xjZ#w~H%32^JeCdLDzvan0e4bGs;mGX{4ZnZcq<<Jr9D;wm4r{9HI&FYcOCj+Vsox*j4{`n*8KL;hB4XDwjj9x$=i>C-z!Pg36#oMfOqLhXOB#53t(vBc$~%f((oOb?4CUg`BgI^DciZ}^8;mmZ$i)q%uavc%{Hh_!mJ<W=Br!MxEy0w2CbuB9xr<p9B1zzafH9unk7Am%eHXN`cwhbVh)?H;7D#fYb(uG5koM3r$@=;XJ68|f5IOJ?&%!lK>!eA3PIP*+-bg<BUx#%o-?%SI!;v}s}HP5)|Ij;Plk7)u18$UPPa9cesl@o)yC%vBJ}1fx;4=8A~MwtClUMo`e{GGV1qQXhF%uEa7;5yHGagt@2dCtHTL>)c5+t)_?1$0@Jtd}sw;6^LIA_A0UECnTqj8gs`Kw;YB9ECkqvcXG_W*Lrws((88KWGK3{OF;`05m7f2_C;#%Jub%lrY96*am5(fd$DFS#m0#PYwnjoE>2F331(u><Ko3Z1kOJsVY^|rk7~B1&iJTiIen;c5Z$`)@bh8L=4=13!s1}_lbg_l=xQR$!7KJJVb4cK3zCgbObM<_@fnpC!Po=Dn~8mAI`nz{Vo`W5kBIioq(|pBJ6%7r(i#17>!MJh1YM-|DEpKEOU<GR=l!rzlcr-`CiamJuz(n~e6>EVR^iD=<q1b4rcUQa?>;x$5I1r|qQPKAI(h~gETKVYv7;@xXOYfUzO=+K)4Q2mgzWIu!H6XP);`UUWsEk$PezdYBI6Cy`?ty|AZh&;aoYc|x8)B_uGXSvH-d@Ymv~+u=04V~Zo{~~`~1PE1y}dWL<j8Mz8jC}@5^QfSXMto-Q4>h+*7D+*lzCm%L;riXzkjFiVza+BTmL2j@WSZhhoe0DNbZ5x9%cPM_@4e51YNeFicI4`-a$T+h^`S^tPNZ><D8giv1VXHewqltCzgalq#0~hu+rj4^0m?d;LjizX=QAZUoK#jIY#<>;@A(Z@omHGSA!pywRfelg(3Wl17)!zeF2L179bye9;Q1FMrZuHv;{78;IWX-dLiIt*=k18_xBI@2=S|^No3N|MrIfFZV`N$sf*Kim@SKw?a{QZ@;K@5a9EVH;R%ZwL7nLM0K-}<08WCH6x_-xU_cpLqXS!L_~No5kCG9;r&KxBHRRH{ey(J3sRd}|AVfZ5jS=|zrn%-S4-L8)Ylfw`11RI`1x_As|fK&6uLcxvS?iH_+_tBO3?TNn77NQhhvET-+*#gTK^-9)kE9I^sCLr;<M%^_J2`6!d%1I_`{$}c~3O{O$I%A{MT+C!?9z!dAtk5+zIy`ZXWZFYeD8efBc)Q#Q(jvkK0Zq*nqhhaw$6ZiWfe>9JR-5=hAPU>&H}pc?sXq2F&rZ6sENHIGJndvFz`Kesxds7Xn|a!s4^8<--U+-7KlvC!=%M?8)(?&vE+`OS3)-wcUN#`ZE(*f=2h9yec~WssHO=|N1Yno52<'
EMBLEM='c-m~eXP4VZmNxil-<j^Nl9Zm_fP{?*cz^)t$@E4prA&G6UCESeO6k4SUEMX)Rb5@}UCm6tz4K+i?Adenoc(8e13@Aw_0);OLP8`6+_?9-&ovQTvGki>{^yUTbRk(TnT~~4Zq`;Vl<!LUbtG&OWfP0rD!fWC-~h(1j`s`#f5I#LxkY3c><uvBcms)Su=DVq9aZ^YX*(K%&(c3N1pmYi;3B*5r>1P{Xg9n*oMBhq)#V*}ePvJA*hko>HdGnj4_Af{vRk6ZI^GTMZAC7wt8(-$>;~Xw=o`Xs-wkgA{%JRS!%lb+c5!yw?ETSa;T7HkXV}xRKchzu--)&`TmkK9gne)46)s4WZ6dzV<eQ`N-?mOEa<=CAC7V1xTX`}jty*|_O8oaPCV&2*_4q<HFr>gyR&G?@oG#y&3maGj`ES!_k=a+X%kFfaI{L2YZkZg|v#`hMOdOH-LC!jk9(E_3lwB2p5cc3C$WuL-k?3vg%3DPF=o@>cFFH>z9-i4C(x#^L%Abv$uGo9kAd);gVA76+%&y#-^zcr4Rk26q&}JxqItA=bG{hcogMLJMuFBUM%HOsYkd&&LWMQ2A^7-`dUd*gdlfSQw-6*BbqvRJe`Y)E|%Q(M&tFd&>zpoTFkg$Q7{FUDOJeY#;PpVE`MWRZjW2QpAO1{(8x=1(nO%=}U>v&(od*R7VO^If(^EMr?fepg!!*zN@eQ+~fNy717cYdk#y7KImfA7bmsf=tkdS|Z{M5^99FOe!nYPPLnHU)4%)hX13-SDZ`=^Mo7ntXj+`rGC?qd2&Jcl`bR=2>y%B2NDBa_p;X{_mcQzdfmccr-oNLassH-6$`g^B*XMO{)L!)E}t_Qy!+G>?_#UMPh+}?O;xKI_Ueu_e3J1|D>bs@EA;Bk5KIbRN3e%CwtGPhF6iehT)&YNXgj<tw4c`L|Pre3%k!~d;%Kblp%Kg$k4V!d)XvXr1ngmI=9+A{$vt+<^r=RfY(SM>|le*UzM*kq`z!0U@0*jkexe|KfUJt>}K%I&FUjuxL(Ts`Q33>OqX2U(9v7a|FgkET-;XCmI@Na%(B?^Bm9pZHbQ20Gw@Gqs<f$x`WymvC}d>^%j}jq@BCO$5ngpAPd^Sb0>bakK72b9h_c154ClKh$?j@fV~Psb2lZ3835KzWWQNjReFovkbWp5-18GBrsf7ChtC6<AsUdg@VM_%wM7>({$=$-etrLmeVPrv(CPZcq0KSEVFExrk|G9TY<1>wFwO&$p?zUGJtS5T$wWeINGJk$I@1jD<F?3a4x>;K~<3B)!bwvt4-T^meU)vGBb@hY+4jim20((rjCAc>xA_fIaAGQher!sSA(XB=<gDDvOGc*tw?CC<$QAbQatAkNX>sai?L*}*NpF%B_BW>B$Rd|X6{inBt!O`!SFvSwg<C=;#;GqckO?fxGJ^0t2IYp66Vv`t|Ku7YSl6+!xk^CtXg#PzSUB1~SKkP1Qe7aSyH*4OzYxNh?<gJZf5$Up-`Qy8Jj}$z|uykeVX65Y}_rAid$>KVEBRX(2Y%qS(>-!?iWVd%9{4NkN7rfoo*l4hMWHZ?15}~?wwQCg#-771hU;#j6`qV_)>QR1XcfIo81}dTxc-<riARm66yko#OD*KxBRuymXnI|~+QdQm=%7%f!<LuG*sK8`Gu^(s}XxEy|M?#=?)kQY;_@8hRHhmy}FtIN|$-)2bEofq<-Ke&z?$YJTiy3v<M2}T*K}-B$<+zWNzH3;TvU<0%ehKi02hG`_pg}(ISxo*+B_d#?(&#?pX2je=c}C83yQ}aKGhxC%0Q`vBh4=#l<ll9FRR6;-l0fm+7#r#FgP})Y(;8Z<h5=Z%bg~{gmjjoi;@2v<B@}Ke!Ze>YxZ#TvT3r}6hCdIIeJ8o}Q-ZfB-Bsz6njudBl3=P4Yl?hIkN;KJ^*`k&VCI<eAHbiRE&Rj#MNP_#H7jF*x_Z6x@|gO{L~o9gZyrs(J7?}Zm~DBIiN&{9EAP%)_Yeo44LKnWX>HfPbR`zu2K!!+&jw;Jdti?rsVE&XL!mA0fW`HaK!&T#sM%Oic!p-Zs!so@htl+#QZF@%cw_WM%<msfC7tx(lwDBLKaygf{d#%+|N3xp>xTX4v^nQzoy?&|diXKHI~K@a-#0<isLF-cWY5*%`MvUw)a+yVhx`-xzpmVBqrdK+B~qg0OUu_9zx#6fx3A_lF1UYtJ8{`fofOh{r_r~o=N+6}ztdX3<b(V-)zHm#nJx1I9Z%O)1F*{O>;vtQBl-6V_JBx-{&%~_W$*O_1s$Xc*(MB-Fi0Ns9|pyuF8yZM3;5IP_nG7FCA|m1S~n8xei3?MsLoLTv&G7nXU&G5oNsb}-<kgP%ks-J@|Cf~t!e&LLst6#W!2Wc()AApes2Qb0Ow9!f5@CQa4VmN9^G$`5S1zb<y2w(WuRMQ>VN(03dtYde{}rYN28~O*ik9*rx&AZ^X4~Cr}i&<+xJ?{67SmD+pCSWbKZT#L+rL=FwfYLf9QghUQ6r=13~zVzbU=UAv$0&7bQYOi6AQiwCHNlr<k1A8QNemLR~n&N&|B_3P{;O6jDX_)_Z$h697<B_YL8`iqXK2fA(Pf<ps;m|M=ftj{R<>_V%KBbCSC;f#xe>=E(ngMwFi#+Mc2AnHsnfuu5vb^x~NDkY4NVO%5D<H4K&VA1ePg`eFZqf%2msdUC1y&EwJEJ)it=$y@fd%Xapc&!!C_9h4l`Qr}%IuU#(R67w*3yCz&sjQ9@-Ib!&|;Vqk^koW<SlMZy?V|%2Z1${u$PER-)A%Bz{*kaf0>OXVDy%cw&OKW?HYvcqsKX!{fSpp_2dCQ<d&1EUylwyC{I=#?VTW;psyfNx>C6p$7f)r!ik<Xr6WZ%+P41L2gw@rPEdUF<lkkHtr1IPC<6X=|z$}cnhf3Bmeb?HBM7EC$cs8;GWd2_kBeA3?Zj8zBUa5BIA^0=<#JkRn?w05Jue8#ycq`}9nV}4bpj+k=MQ2#>{V2q+OFI%1S9}%8jKxP?(P4y$Fj4&YzB|eGwnf`<PJ8ZT`j4XWUJid+?9BpdKCqn2PcXI^?bPK)_{>dOy*<?Vt5)p!u=9ql5YS${R>!`LN3yGnNsBm7$mQ#I`ndCb7-yU6x7;kUv+#6GO?45c#5QX^CKsTG{A3r^>OX+IGtNGURv%!-oY1>nm9dy&-fBtkvQ;KfM@hoNIZfo~S?XH{;@t;yqh{7WMhXL}ZdKKD5Xc5dc$WaUuvHA$Cdd;C1k)k&o(4_AB;S5Ng`QNoL2lz>rpd)Ra&Mbrj+dBFm^CX`H@7vul91LwqL#@P!RLE2Ur`7PPWj90stL!>h;4;GlZ9Vh!LJc4OU$0ES^N(CiM4Lb1a*=A$n*p7KM^mZ%uh*sj*gs>SLbXz<c=po;@A-tZ?V>LXbf=d4{>><uo^QD&Q(d{)*u7eb<iDjJ04d|)G%g0=D8&r|@exQ#W*jeia3<<bj)Dn4OtSS5W86#r56t9a2g<;Q>HkKT${yG|`83HHWgUA7z$ZzAt!_LRCQra>^fQv29zG0?uU2+IGixQY?3<dz@j|{#(if%;bofWF!3${NN5ah2LB!oPv0lZ4KRfXzC6I6%GRXgGP5kTbqAF%<eyO6%+Yj3BuX#^xdFO)h{fntrGid+G%uJInX@!kD<NG%n_Y`g$t`G0*ai-xcgYtxeH7Lgh$us#!LW^#L$$uv#&p><jXet9S7q+Y6ko<IW(V;u|MEL=1Bj?NTCzAiC$=KdR>qlwH4m0ol*8`{D$ybPPG$i+bCKfZzvOd)`&K#|`D|XekJYDn*r0{7xIP}ucc69Oyz3-(85tm~GuagrC<-e^-z(23mmA~vP>O!LJ${!w$EuS%d^=R^E*UNuenpi*Q+_aKAx10CRd6t}ByVKgaRK2V46jVu=73uMPy^6HSat;9gB+5}py=0Q**a7_aRfsn!e^}S0ZH<YY?CCT%+=96XL;kIhTI_0II5Z&xrq^3X_$1ireeh^}l9~MH6!gLQZa#JwOh84qkdp2Dtn6qLE$`@9sa<gzzSZ!|l7U1nkr+JOP7ZCF`mQF^p`+fkNpBv8o!<;k(uu$f|CLt;2K@iwtFx#ueEz8So2A)1we-?4?LXG0uZfA}6XyTkIl9=A99?k;S-)Lhzu@1I3Lt+Pf&tEV)$fz^emCdSNx+6f{s`ycet=t=@&_zE#r#n&KAwzCBt}}vfywO1(R^yLkh>-GFAZf~leUSl4i;gO9YfuuPl47IG0gm<Euwq^>Hp)5^r}a1>LbdH9K0uluQf0nKy}Km@O&Yk9Xwof?MAuOs(OuzTk%YTh^hEME;(|dkfv%w#2r;;$<lvLh96Wn)NaZV!X=t(#jh=Lts(yXr{`2YS8_@-p8Uu4lixh3Kh!fT8oFn3zg<0HkgVgG4*1sFwUzV!ErDAP!~6{_^m4f<qG6I>l>|5l12KuQ(_SVIxAaqutZVp<im&1#KlIt1h01qtC;#n9b>o_M=cqbqr+t2q41G3RNG@x52MIsZz=YA3Ca*yNLQ|KFap6xA!o5)QiToo~>1C&IlaYaR{1IRU4)Kt{EQ{}SrJftnm13>pH!6NDa9vZ)rea7gin;W;LKaMQheGH_8J=DSet?{zIa3#aX@(s1=aq?Wjgo(SIERZPcHovv#_G+ncgKw_SAD1B+ivRHH^&{ql^xSTWa)~(ezAO8DuDbqL&D7B?%r6t`yhm24$Fb}R^K{9qv&@&ml68^Wy%%mdWs+U*OeR9|NHB+-#sb)+g*EQ0pFVtu1;ub_Q+X*TT$i5NV&u3-xz2eACO+gw?E0l_a^Z^vWOn<5Y17<NqWtMMp6XrD&a>|`MM$rT%uksHOqeBm^zjV*`&m!bHf8SBz{*1JcscqRp>>w&Yx`dDgQ)~{BMp*|MmW&!o^CiT`r;Z>tk=`)b}Oy&d{!#>93zpTXNoa3{NGmF1c?`JGUf`-ZPe|{sYcX!bxfN$0<I{<U@I>ENv*=Vk<mv$QY@b5ouM$XShs|9e#G9cH_8iaEI3KwEoYp=D&VYd3)JA(-xJ)Vaz4H#NdmPRgVvxZ7J2*;g?uhhl_(vVN4?q(#d}Bb?ZBypir-S{b!{5ADkDwzk?ECPDzu#z)~UJSMzPq|G>3OO+ivYC}fmuvXx2z8`&k4IqU)hQSm2V8eM#ybnG#dKcJklOC*s0^_Kj%?Xwa$9Jo$kNo%*pU(ag$o_Wj3E-yGgY%QJ|RRWt>1i!sj-ndw~Ef>RkRyM#q!)TO^-WX(0S7~;X&{^0acwH75A7*ticr@TVK->1fMpX4VRvNLv`G9|P%Bd;?H;x;}s{+Xm=!&4qISmUMpHmZqa;ERvoLy6rO6>62Vs2HHsMbXpC%73+`Xpu7o3-dI$3*%c)f0R5HY_FJ-EN_Fn@G<!obUTQ@XS`N?1TOji70}?7o|d8>^uC{)HbmI_`gRhcS?lGJw@uCbRRQA_|j1Rz&|fl`9H3omh!QhrA_(V@7^5$`K{XhAot(9$6g&bFXGJdh1&A9@e<0ty%M}xEZtT>{!IVH4M2E$DS5jmbftv=O$D)oNp2x!Q;|0mDY}!LP_K5wv4`Q6-rI_Sjuq3RI58HevY10+A#jYq)_se(;QDn;u!y9*E+$YRZU};w8oF)Zy8^$aYFlA3j#f$ZgL=(BmvkdP+YA0t{k@kx_J#})o9trwfr?UxKJ!aPvl_q@SUMsKFNs+sbH)BcPi<`lW}nu@Kp&Jy^1UezmXO>CWkqL}&I0u>Z!Gmji~M<eLChYxwcvmA?D(}({^^+dkByW6y>Vjgl5@*1{_@f6)6>39@^3EsZx`J=5MI%*01yzuMhIyQ2{h}dql4)VB@eRz1CFCg&DO`o;@!~9=|s@-G(Ioq&D01fa;hYjEW>y78a#5@FiFwYks{?SMKnpl(M3(kqvVJf8=TE0S2T59B|C)d5(-Bh%GXVXN4}2<VdvvwJ@voc)X+wR)lBU}*S3RYxWn0eJd+qMyJp36s=f>I2NO_H0ZYYPGOiB%<OLDd2=&4&0}#poqW~~O-S>vNuhD)O+B~B|{Dp6{l)vqtRr14^XUwmk&D?5<OUJB#Y|Y)axMwHyKfazkR+8(kVVla^>%q!JALLJ+FCefgMafS%fGDFk@fi9$dLCRr=q}l9gpnF}WOC4OvK=Ph_Gx7b1KGGCi$P+fkQk~5)@<9ka=LY5vec}X{F3IHG7Qg99RmXh0|Lw0R3)9d1O5drsNxNp##F+VA$f;|bwt_z*b7I(2ZaPbxDGK9#d(PaH4xN8P@_`)1aZA55F3))NKPO5SFk}#m5D5vstj!0w@@*kM2J`AV*c=tpPL#btJGf9E&~kpABn6q*5Txow}cV^UqJJX!V66S`TuqIJSry3j?vWeUq74Nz8+jNxIN#w;^qGB#jGV3d`mZV<=wT)+w-M+Vg4DkdLxuS6K~jJgd&SO=sxOZhZq;#3PUy!6g7&TDhWL7zKUQ9HYw#6*L8fB%S*#UV^#a;WMg)sHa%J%Z<ZnaY*sASB`T35iIb&*B66x+Q1T;wZg{@P-6QgAQ`@%8_qx7o&{^0b2juV*k_LB3n<!uw;0`sa_CRiF`jp@eKoU(}G05>;x(Fe#m=%jTh0kKKXkxKlu_o${4wBC$4OPhu99j?yo0P9g`=S0v@;^YK5P70%;3g6%e?Y=3Aem$MhrJ6j7YCB#o5sV_<!6)1RtfL9>h&`BtEJ<C!UGxu>sq=}d3(mWBNu4y8Yv+E&7KlWFRzH0dAB}@x>?zfZ$tEllqfgFLPCa$+oAc>JJiq{g3lI`qv;rl4U$5}))au>cD+2_s#QEokqa;jvRIG`Sye1(QbFXinbbfr-tS~$tz7DXD6G)}IwdnZJ&h<4BGD<p{3hbVL>5S%CI{9m^)?nx=5yurkTP^w$z)Wqs0f_I=XFgsiClH{nRfa3WF5Y-$fYe)m5N!j{}8w^AOO22q0NC^&)#W)2<5-qQ;ppwVFLpao~iQHy7<?fb8<dbF4<L^JUd^1I*v9h>JzWIxj(#{_i;V|I95Ua)z=H=Z4u%x;2vPP2l;<i|LSRPW64hjJ2(uN!efmQV1?;_Z)!9wNzgtY+I|3Xqge=mDT>4I417xx#!_*4=m==tWTP@(FMGBQx(7I{5kZlQ#e6!Sj*Eq?YZBj4Jsal-4qpMogwUg>7b|L#VacT@V)08`JC{u^soJuxFNk>(@8jdcVlG)M=J;X`=2sT;maf<q0VOPZrmZUqpA+&)xtO&r)i2qFRD3d-S_8u|Xmbk_IMXg#9@RqR5Bv03-H_n`$bVffK2w$JP5Dooi>R3JY@?*%#|z%`Ddnw=AJvK<ZdLwk?bQ9#Wg8c4lf1cFUA|DdD;DTwX-P%wZGPx=I<#{}C)6lZ{0T0xc=MB7**_CSW)~Eq!)#TUup;j)?YvYZ@gY?y1in>vbk{<bCRv88B7t&pA(KuIVO+FrEQ=gD(zjumEGx*;aUr)<Y37i~t3*D{bH$MXv45bEO<N;_#dHE88B|>o0o;m65oEalm&I}sMo==nlA$PhKA$OhriEo8F{sD;k7p8Zbt+iaHrX3-ck)-HQ{ATF4@LfvIsypL{vYLXjsMHmf~Mqr8_n0`Z=R3+>T&y)ll#Zk^jCMPr;MT1^QF}X#|)BwbF;B_xq3&W@o(tbq$v5^8{<=HQ|+R@Z#V4L=*>Dt@@EIVng7ldbS#u|7;3g5Qw7%muI+=N?&;bqT`ea^xXfS>SS15FCNg0PbOfX18X!7=WsHRM$iQ5ITh%bA<xZEE(l7*$b=oYnV&F<L#^q9pL_9v+FY`G9tOkfK;Snl|0tW+J44knIT(ULS0>2NACuiH5lux*^kq08$z!2I?TRKf4?tYwki|XL4&9Wy^FRdef9f1xDPgVKm82;<~i<%s}wNU=*@x&!Ebic~|b$#yTQRT1CCO_N^-anfevjpG5Z*Mf$u2k-ULsx0|wyl1e_3iCL=(M-77SNu=OGE;Dn;bsLi|&Ql+C5gLq52Pm0nTGu<|g6_5#H#U6&nzR96>yga0m@RL|_7@fwP%7z>&!3q~U=#B^y5V-so1@!Unl56Ter<8d2wkd|_n3(lJs*h^I8n6DeDFu!eG`sVFj!k?7bOzyid)@Ct+G0ZO`#MQ6Bg#UeBTNUy9!$)DXG`|UO7Ug0zO(*&Br1O8vH3P0>!)D*62NsrIDzqsG}?#bkf6UuX4z2;_rw|vYedB5a2mbP_&eCd1u^50-hdb-kEoa*gr*wo}*n!~4ljpe;rIJy0CVYjzWV7uF4{!!acC^0q*AjVyqf+N5%-|48F9swLy5ibi_EOQVL8Nd&*luQf*ZgBauIMlc1sC)1!D-^rlX`I_O)#sKrnMrX&{f(;E^ljHtJV)^jaiVQi9DcG@vMd06)wXooqVg|Ux<M36!?Ii~Il7ceoZ+}lLkW8nC8lOu;r;Kc9~JB(#iNA`LcQ=-2tg1!tx<ML{qK!&^>2G;O{LH*`J*mcx*9y4kRPjPg(z2@#J5W)ZH@Os2fTKFbn|-SA?Cwwy$=5Lwtuj%W=#vd9Ty?z4_nHK!a#UaQ$FcM=}lusGt!%-q3jOOOb3E3-9u8g??)hf9SgQ58(0AF0f;VenRF_a%O;Cl7Q}nkkoPR`w%VRX!u$*s)Kj7WrQ{NWDiIwMADse5lUq1euX_ZDWv!&Ot9HF?1KL-7yB3su&xYAli42z&_?)hxd}{b~v9MyOE39p)t1Z#9u%@71aOk+>keAY9q)_=Q(o;>k(vttOd)8KRb<b;+?5F2~M{W59I0zHp4}?FgFM6t6EBn5yZ`>c-yh!EGy2V&OPt^Ot;@N$Ju$C}ZkK1E^cAKvELLu~)7Z1{6p>-VO%0B5xq;V*GR)&D+s>o+P|Cbz>0AzLyrQ&HN3)|orr98w(xpX3#9LaHMv5;5eLl=?s#?m)*h{Oq1PE)O<hSHf4j!RX1rxLintJMO%>Z!h?L2T>MxZ9|eZO_r0H6J)3*c1?<Y$gGSl*=c9Xu+)E*Z>+H@J0@=8R||?oitLU=s|kB(<2DlP^7Sdlgj_*1p49qc?;*Nfje3<zg!F+HI<iGd8o;^D%n5n9Bml+dI0~qYmX+jua7-I{H~5z|38ytNB-U9Ih}%VybmQ02V3ES6jp=V4_CG9eA1iLZNdHIwYOtrCzSuHuB(H6*<{?%5Xj%MP|1c^Sdt|UloJUBzL3r5(}iNTkjo@9$yBUQ9{kC1F7-%P-kSP~<H`d^2$Fdr=lK={5;{@ZjdH!>)M}1tAn>_{fhxXPuav5R<HI=}gCh|5JXnDs<U#%rcmui0C5BIng>4AdX#MV^g#-WG=6BE<8b)VpvbctXEhK~dueFpv?wqqQH&zcu9clee?a49aCNBQ_o!W1nOuac}{$=~}xjD1$qLn-C<+IiMN|EM9R1`H+buhf^H`&4au(ta?TuiYWWqViz6jH(7_O_@In#GA7{?oexg$Ae69wwJXk&6!kENet2M5M^0A&|K!6hK65Q0l^SB1B{om*Y}`$QAM#E<IEn?o;E5^l-mp>W-}fnXmeKqvDRYs$;DHxTPd;io}<F2dv342{?3s{c_-HDs{)eNO>*`uLf2$B&SCDM{~*fLh3eGpuOuK7l1mPGi>#VGC~Z0)?{H_mR95<81)lXywVhYzj?~VsiO`3!?W2p3(nTH#)s?W|K6Q`+~UvR)T;&O5AUzGZGQXV#L9*010`(eW!>_T0QF7``(7tBw;aYedjLTi?p@x()~e8j72$g#KO3Pv&7A^;3klB-O|eqPv8kfhig2r#y(WsI9EXcJzhok%=r}50$Up=NG6DI3<ayA~Fm93r5Pl(-Pr*oM;>BW?=W}2bnQS7H8u4AjarIhYGz0a-Oodhzt0l)Fid59GT!G+CF47DqpHoE61?LMf7X$(dgcuMA2#T21kjQ0|iIM*J(BTUb1>|jm;Xk-qao?asXpg3Y=*{n9Wm6ApwTb|=b5oHwCGZ85fkXUttu6gwV_xHj_MXgrcrbPb$IdG8-#i_AdsP4S@yuV=Pk(u-Qg=wzG55cm+P^*iAmr`4hDr<K8kHn`*M3*?-_w4Kun{_h8YX1cDja@_h65Cxx<P1fhwxT!cXT)fG*c1Q8kUgMh!29(%nc11f^dAQ2BHJx&u5YbC6EG4fg~2VLIxlLCITFBo=bzYv$-Tp0Z1NZA(f8x^?#mCC#t^XTH1KknQj=Tk2M+<I|vMrKS3e@el2i;O0k$r7V?Tv1QUZZNZ_O*%m`RP64Qt~gAt$V|NIJH+%!yp$9)>=3Ol;IuZJ0CRlX<YF6C2SV%lA>8a~u!=zKS1aUDY_#6Ka@`AXq;Z{~D4S9hdq)8;Q9&wl%8dTE-hTh=Wn^Sk9mP0R=7lIQ9_do{grwRxXr(!?-HE7SY{&Gyq-V5-h!zQ=?d9!HKive4dT8oiZ~2<@Xh`8Hz9@qlCFH-@f{98qzBDEX7q<qIcURa>@H1neE;&-5SU4B%e`7m!PV@ImtMN_{~g2c962965COC)sqe9=K)KoNaou4ZT${Yc;D}F&hofFIlZxxm61Q{HcwY1gt<7GCD5!wlZ2XvdLj2!n|;x{xX-xSV+bOj96cDxbF>wz=pV|)3uqP|2rXOK1axlkEqF!%d)r}>Q$JXpa<);Cz=0Jl`hwce_A?@#aziNmtFnwN&Cx5wC3vThI++Hf44NRBd%O7l^tX2L38Q6|EQD6r%k`Cp#tQ*6PC1Spc=YY;5qyH0rK?1ONY;BAJP7gnrwB%GB)%P6p0pVRG3f|!kjB0<McqYtk1N)$*Oj=?dnPqoFfPyrT}24$mcjN1M-IvX+9ieGO0o#pGd@x966LtB>`bT$TKbX^i;X#S)-#MaHmoC>Q$f0zZ!r?hJY6+5S;><)0Kj!i}N$Jd^#rcoKQ%CT>!<^6frq8luHgz<kQPE+W^5es2RwgKG&Kmz1GEYd;~t?Bu18KIM7)!x=EXtX#D$Jm991UKfF6Bi%HkEJqtfyD8HChS1oB(Q?DD@UoD+dWxne95dZGn8(+N~(EewI2RgkSCe1o|MaC+_{-V9EA+T70Spk?p)C|A^glLU$Z~1Shy9kcbb(L%(Dtxx2ZdJoKG2urJ*GkIO6OAzsot*MqEl)6&KMasR;19?gkOySWaXBV-H~{KCG<c-%$Y(I(v5|7g8n63fRl8Mj;TU*Mt?U5XY&T#8?RvFYEd!MWItucy_!dzLrdpgF^$8Y=`78t(#av1%=7Da(6ez{~Tp_it<7Hd>QkCzB`~@y|GMApsrrhM9l#YWH=|e}}8E7kP&fK7(lM?2CM8N-x74G-%=E0I&_|L$vFVtQiHD4RzO*!*yTKr*ealBLvN`_;RjXPs&mxG6h-%|K3+N<2{e2aRP80>`goxSd=+x>1Z5*1rNSrzh6Yc^RAA!0?eZOm4yNei(Aclakn<V-O)S<x28y|R|}Ed?~6B0rErJ`a*-n3GJ6WV7j1Dv{4;;Q)f-{=Uxvlz_$$4D?mYrFO+VK3=Q&R>iX_fnBY5qs>aQ=8d%~^|A+&H&p~P0#;D3cmV#UDuP=Eu*xL|3lNAEa-h{fM1dd)`Am>cj^^URz@hAsL%HF>OkyORjOQ|GAPEEs;_%R=Vjcizo7QN;)FqO`1$5$b4WD!Ke^@!H2yv?aB)9*#y?evCg_GYsss8He)Qwhg`~Jk`8PivboA<^b{(XeS9W3sK>mQ?HALH|ke}epBP$JZ=VsC%iY>!wuCYlHqBX?6nEMZ9H4^)8`+Nj$S-)Yh_6<6a!IGb!&jHZi5%S6W_;14)oaJVo9Ab%Jje3$}28_<84g5lx8!GXi@ukbc7gn_<8nu^96!A#Q|uQ}rlCv0!_$C@<|{={gtT`$8Fzyyr7sxTt}RsclsCn)E5-3lBfn;I$>axeuDJHW`M;=@P!v#F6-ayXNT@r6{em=cAoBIE=<!^Qi8Y~ra(BPLq@Pz9KUE!w=HfEZtD<gAwm{nzvHxvH>nfAY?_^wqWU-<M{;dj$M{;`XS#dw=}a>9S{_)w_+Io3)2T+(H6dg4%7`>=c+fAy`N+Bl+(#Zr|-UixSJdvDHU?I4naRcGPStAq5J#1n`PIn(xx4voS8&?^>#<$%G;gWj>Vf<kJlEf$G2j*nue+8XACEU=A7p3SMKw{UgJJj;<`sG>^62`RVe}scN(00p^T0VFV!dM%9DsgYcWR65tQu63w~k$T6f^)c_}y&t<@rVCo?{hJ%perX`6tO$0;*3<^AH#Rd0)MIi^@Xblf8=>Vs4h(7}DKcsnG`GtxvdBxu@AD6krSQ)L|9lte3b}t8idpG$I=buc-e|S6DH1iM!R$OD_erxS=<(^UqyOOBzH`Pu<<4$)4^gf84AfWDS7U<MayMuS4uow4Wz03xpZCc&h4Q545b{w^@vp%cNN9bIDDJkokGM!216GJA!sw{w}6$-#MGx=;1)H{_NNvC3f_W4YLCe3s}Ur`hbG%nx)j1nWm1H*$yxOA-QYG>z~vn_A3RT*p5TGjGcvoZ?!U#m2$0SvGLaL1#KTDx8Wma7rTHV7e-A{DZkG*Bvt4nP4CBZIOGVW28P^f%I9PR1s<Tq~0?vZ<PHdf-BUxu)VX*;H7r71nTJ4HW_ZHzeT&!52OLyH|5!K5jXtEob)bjP6`2Khm?C8our3zkV`_#5~}j@94|7Y8#hp4`gnK;d6JPMAXmEye%tUcf2r7|AyOWgdORuBa~Idn5ZLxciR*{nv3ZD;r<CQ%cNV#me28=H9REcGJ?$Kb6E~hJ{@BS53>MMkQg2)=F){Mb(C-(PC{G^jvx^q0)>nZ9dS)O)$%7>l<m~(RN$>TJsxcU1XV&JT5eQ)@C%KK=h(WgVX(N0r(%W1+9GuU1)8wPWIz)Nnb<@+{@T#!BM=&P0k=1XKd;zY;OeR(<q!YlxsJn?Qv$UDcvwYzsgm<v@eeDf#q5aXSTMhj7ph-Q=(~=#Z7a9E{4bx)m}1c{86`)5d$YED#=R@$x5E14PR~N2DCxS}UB=#V3Zz3j>5}1au}p7kTx1K8{8?jXblf|l)lA`3DmxNd$LeJ<XAci#29E&d7Yi9s{!BU!0|cIq55p92nIs&<M+OSHG?z^QeF17ZGTfibB)D7>BvTFSMm?z4{6@{M25z%nZZ|403xGoK+MuDaS1Z#jsAX!J%mHOpF^!IGorr}z%soxd<ujw{_>QLS(>fiH9R33hgq3r0UP=v*)_lj(<A*-GBNfACR<thyTrddmrHU>F;-5FpO1YTh+P<znI9__#mfqRohKa6NnQxv=TS6xA&5~=pzE)X3AKX#6u<aS}S={a>jkmOe^<}``X@QdEJiD!5YqTA=111c1diSPaP!ql3pC^KzXAuMn{Q{EcVlg7U$I6;Uo?y}jM>}{3)SIGlDh3jc4fcWX`FsYf089Yr3Q$To2GxzhbZ}XMWucIEOca!07EFYSwxyL^vtIYc+ci*o_6jHjrctYUAOS}e7biTT0QXM-@`%MOT)B`-CHfEF5(FU3fW5mw+pzdP-0t9}BBc5cjn>PSj)5B8$NVm$$<GZ%+yH8!2(MIhArStwaRwEVzVDT7<LSI}zb(A<$m?l&>tgNK&qiNfs5M*!0l>?vfIq<<xk!u1tpB!KuG$TYdb^qu?zBUT5p-2rrz;zUy%s<K=-P8Ce6>?miBK!*nr8A}qy3696MkqNU_Sg7Eqc<<?Hz)tBcu8w?@$&2PpzyO8U#VHfy1$(BZ(1UBSSz)Qt?3$lq}?s1pXl|($qxgf=32)4FROUvFqs7ieu=K>#C|MS{4RTkBwDZ%_;y<t6m1-S9~Y%?ZC5uf0kWhXcCuCiDHH?W(r(-c=!lEJn)LB`!MMJ&~8|ez?zPa<<nv+QHO{{Eb{$_Ul`g(XYqot4wOUYU#JN1=lgdjv5*Z+<>CbX?&;Vs?vFj4K>xKo{;<m3Rx`_|>~G(k@%8MR>y72J-d%;Kdn|;DUU$0{Mw;q0v|R|Ps4u`fn6^SK8w7&5Wg@LndlAF+kJLQZaB(AC9UR31O#Trlf&3$k3SYyrKI>d%=?E|!SzZ<Rbw%7)M2OCoG<A;4kMtdi5BKHLv0^^Kb16`7S>RM8f}$d^DDYf9M_DLv(Q@E|s)K{puw-iBrWHd+rh#ostyJvs@mjqWgx%()pk$Uk3#JL)T`Acf%$mqqCQKd3KMPaI^I0-<WK+{WAiRg=_ZY9}{I)8+&{VnqGq@};A`~BK#D?D)>N@7b;=8a;ZCQM!;R|Kyw`&VHcVzAM?Edw}88v=d&;0H|<rnuGzkV|M{*3X*rPC+d*tM0nH{08nD)(XT5G|i=6DcYz(p-%WSR_&jYh=wp7mG=K;Im4$&rKeh$&K8Wif?soT_v0F212jUoB0p3vOE($!ygcPI14Ol=ycFU3q?0o0SMSD1-OLrL{+PUeU)4;J<um`S)NOWdCMG@3vd8Ht%wD9#WD}1J(Y}scK|R4;e-C$h6*qaxMUC+DI%N%knub{2+V4w1W_2R(fC%a?7~M(Lj^aCCBbtvTbE!?v)QC1a@moA<GJKMP;R=pN|;E|r8fp~V}nXDYdM%p4vyuMU&z9S1{5^Xe=7f%8oKE7Ab&+njRx}e{n6b^_U^Un<`wUOR(Mhueps8YscG>4aJO%+R@X08nEul|DiYX&vQAYuWcx6ovzf$9E<VO*3xhxTkKN0EUYTCMQaWAE8R?(2Qo|2v@ezmJ;~jn8)jB<6%mqZq6Ao6ekh*8WLX1v(wC>1)dgw<B1nH?nDh;7l5;R;x5^EQc_$&y&m`{b^!)chOJ^LB(%Sp>r0em!7fmawn;8h~q7O1xd3<tocT(-aj%7FvQU-g|@*#`N$j^Wsbp@Y-lHKmC7j3{zEUjT=aKk_-i$WK+E9MYbq?Cati9qS`U^4Yj;YpRg42m0RW+E=Ew3*f2H1qD?9DJFyb@uHjm^X4KFv*j}2zqot1{_cc&pKxzfa^K2)w{*(Uiq*jP9Q@)!Y4t*IUlCV{$o3nF_)pkd74}N$syA}@!jy5QT~zXi@18RMzwa;p_wLmGP3wze!i1F;`#-ylX#JOFXxZ)!1g$F4vMj90LfA7YuSf!2K8Yl{$w^o?Wmd4I$Qv@+(v=mH7^%VJ$UtJG&o<S37~9g01<ac|f@ll8FhD&>TN3gx9e@}tpG-3e2KGG*DLlXfEh%P`Fa_Y0EmH^m2ao|e1n5+&`gIsUiYi{ET!LBiN*0)jB5*q9k(i;*x4;z>@niWUfbEX1d<cWYFAa(IX7D-7M23pw;r>S|VGWkM7<?A(&e{l_-Ik1A8QS@v@VBkAM9BIOwK?YNGtRRa^hQ%&Bl)hu{qoJMqYHr>SQdGD#$H;q?<us~IgH>A8c1m571jqKtb0u4Iyd;6^<&p&2~K_f|9p4t|NZy*?;d&U*W61JTp4HPGO2YF@0jAYuI;KkB}lXnmJuO^)}}$>>H31sel;w`1QGW--Qh=G(e<%xTodxZCq*$2K`3x=mW7Z(`H=wp2M|7&OTwSJN?WsNYlOmsY3RVob%euCmGG6Y#3_W&5MjXq%mr9_;5(r3U<)9B5I#6xphmRlh85sUl8}=GU_M+rHBgHUts21Ug>8-BFv)dAL?eBs1{kHAs$577FBCId;esRDhDsYRJB7$qS=dt0ON}hL**|ZdBy!sIZO_H8&y}A{;5UYHTj1`NvcG;e<0Gz7avY0%amrd+updy`FKtshlD5^J&F-{tO_`zW8u*%0oY7PNu{=NPCm&s?Z#|m0JSoqV3u9gZ<%esDk$0YUhELbygRfP*X5e+Yq`iauK+INTs{fJvJDU$^cvaPwO|71YWk>pH{g=oXi;`FX$%nmCMT{g?E~kY^ArDG!85m>^ag(7!^ooG9!(70bichmTfc7ep;BD|4B9a2ahwFgwLtK);?b<djxq3KXB51WNa=@eD6$0?_^x!((0z%r<X;yQgkQGvcfk`}93lmd9vhT;wb@VeV&~QnGh*bjlZ-l+pbpIKoywsEhoBQqZ3027jCA*@Dt5^Ilr<A)&aqF!0%ZKADXWiY$V>5y1nZo1K)~k8zVQ4`+GL!#7-xO_gCA1$2IOnE;TZxggQ|h=c=}KNFg<7T5sJMnE*K1BbK2#|tZ%>k&Gx`jdTc;ZZNE>Q5B0$QjEK>R7aLrE0W&zo5h#7mZzno9x62tjS0$7bC7f~qrurq|CixLHx0-5!#5h8&+ZId`AF*V6|wUSL-3&WrFN(mqxSdH(27uGBjgN9os0kP9OgGvi(;2HqIK=KH2swyzBBH&qyS((qKNBYYnL+hHn56(yv*ED&aFBD<}Er-lcR|x{wpVw3|H*n~wu7=5Z%oeS5wlE6!$=Q;@O``=j`<r(sOgYmm@o%m)cCM7ZeK5JXX#Vv@>#Cbslrs;Gs=s)3DzJnv&KOT;Wx#*hYlk~~)AeqP*VFeUKO{KQ_v2RCAFTxwjq3Pl18}ufuQVHFiVwNuwHfuxa}_-J*=rrG(6)0a%zV--tc82atYVs~+M&JBwE5&75!1s*Qn7)e0KlH2{h3Gr`khD)rc=pWIxPqV7-AvE=Ti_1>pHksMMZ%5f+FTY?VA85K;vBtVqRc45L9|42)L|Li9mD%N(&h4IJ%B$tCguD@aB%80?vmP1eX$Is{h$sa!~0%@|39Hx%O!*BW;(;4jc(g;o^yAyP`^5($o+*qXL(lNXH;HVeagULSai+X<Uh<^^jn^Hk1oK_v?43EPinH?#$A;U|vj~P-1_2-dH_`|NYU}S9eFBp05Q)v1F0Q3;OdD`h7%udiOwAwU3&ndIu=RhNa#@f)qRCm`bZwY107G08$5W4QLmoa|*~WTTCXe2*q^`hg*oywj$OVx(*0QcX$Y+U~mc=x`R<JK9r}qoe`GL0ptNb3Bu<KG!z1vXCdH)fV7b10U{)bXH_6SKo=Q@@2Gvr_FV)13_Lq1S->z`RS2w{df9~tt5SALwg&G}6%m9FQ(zl7pNUiV4OABKQZ7B*|G763yPQd_(K3g;r^=_f3=#83+s@6?qciOignO0&tRMklf{-66r(&n_g}FRW20njb63Vv~iEU2uT31dxxv!o~*h&U8{OYvv(>voodoZ><PnI1M;;)~6F=@(RhMsAl$ES@KRQ@7eZ4~N%XP4UEy&pTxkZ9eY-13E{=p%gq43n+O>_lm9qTFtl$H!Z~Yk@giHU#nc$$V}_hl`+n+QQo1kc2g_LbOQ4UASQ#P2@5;TGU9U60vw}kmhi*Ng(rFAwydovdN+TLxV?tQsij0w^*c&A{5fWN636NaKa*&TMt=%xn#hodiHd?HeR<{p1L^OYFFSrCYUGq1>Z4UQ!80IL<h9Fy^x`RhDEsDWO69e|D)TI1e#2jP3hq8&@2RW4n8~WFOECcPEV*(7W_U^im6yXmrJMuhxio9CF-fz3gzBXm=I847T%h8-p+pg<utt4bR9>Po}CGvOvrD2ecjUTIhkKPo->7lZ=0qmJv~!eKI;Pip=oEV>|1KIC-5hGwS~)3@t&>%SG)*O=g8;Br^>g_HZGs2ADgO9PmMO~Wq2|y3xtS#V!%!eE*3K@v{6v)u9U>vL|IjpXIOfqp;HQkIY*Moczk$})l+DOCrqQ|QX{FMJ~4H8aZ*Etcx>QM3d|%k3^oD=0y3nnvtctE2%jd?0<Z$BUAHR^9`p4J$7{!1?y*tt=y*^K3`#h`E2s!U9+(0h%MfAZvI)klG`X1X`}~$1Zb}(;er}t1*Ti%A)I`-fKkdy{$o;cp6IF<jX%oAOg?uU&q!Jh9!UIiM1L12lwXz*{=5K=hb#$@HfBk$`=2DJr1}gbtq4Io&Y?ZWiN4*u~zI}eeRtmKe;D!A1Z28q`=dR2{<O{C$z0oQAvTl>8W0|^`5X|>9^q$t!@p(Rv2S2Zw(wVvT{M_iwRC}z|1YW0UK>l)ISw$`>=aS=G_Ju(i&P!9f$mP$A!gMjK4E3i+29k*ZfO-HH&}v{Nz6DH&D`sLY${uavGgIWnwZ^-ft%)*k%EJ>i1Exvj3qp~WsARFg0$#ut7!A6N-5#ylV^#0yL}k3J-CGzv+Op^8noS71d>VOCB4ns0q3f<?7CT71hUI)ZrX}L1GU-(nlmu9@6y~_32ddmM#Pf62rUS2)^T%s8=v6VD&kchWSYoabAAF&yY}4iqg%TC;9Xm)^((vV)^xe`)u^5LKt74l^&s1N`kquXUC`*sW`9H6n9<_KMc$lR<Uo0)n8}}4`hi-|9_So{wZc7{Md|)n^>M+ffg;kg^AO70X=D`dT1CA=sPK}R^)gZd5K!9H^sj7krujz=$BA<*4@c}s*Q}a2kSR_)>DcK5AszC|J35<5D2A;$*6wfBpE&q7iovf>ibKc^tb7sc9x>z|ot<N{q<iJ2CmE`iY9YqPdgCKwcf&_#UP-wE{ot|q>R?Xw1&V{+^#hLQC<D>1G-6-4O7eM|RQb71bI#_%G^5^rJbRs5<9C-+uufqe1O#U?LvGGhgF<p06E<RQ@kG7o4^A(rmbXfqxkW3DeVy+e+UR6~}P9$*~i*&Iz5?`z6S`&Ty=7d<tR7$0WDZIZww!Wx;0qA|j{{F?$7jx3TznDHdZdxk8bTL?3a30Xye%QkX>K!&#?R6VIJBd)xe<fV?M&}6AGQBRXVSXFqRh@vT3h|LzIT&r##@h9Eqf8&!^8(jJ676K5t2<T2vUM8-ZfbO1bXk@`4~w+-Psc#}6;Mo}$a5JnpTbf>RSIQS_bk00*i9ebJ~t`mhrt)b0ibe8LF8DH0T?E*P2bg9RcET@%}>_>D6Y=8TRv&{1_(cJ4RFo2q1YO7RjEbO#sZrH+Vd$CG9yD5gyIJp?TXu~$drFqmA=-|JMb6T1fLx)#12ga`jr#@gL7jQN77LN2tzTM$RGLfLmF2C^B36qN09$3jBYfwKW&{=iX-iS`|8E`@@e(EJB{xjG`@e{_;9sxqg;6ZaOT#j3J|#$7lXHp?)`8n*>+gX2l=z!whxwekcg)82gXQt>9Sn9CU*;m3uASG(t8zO2T>06HJjDR@y1xAG+wu>o>r~c!2P_E;{^@?!DyQ<@v<!gW<l49u4395OBZ580E-P(k%~DH;vJwmTnb4!z*|-34I&4=RdeN|<6s})0s51%{$zZZwgwflUdaR>TBRv9yHWLl6a}t1HyZf9Q7zLh6repcIw)IHquxZ_Y<Q|?U`60GECL<Mr{ZL=Z_~E-%}#G2?Y5%aSpJ!z?i<o0gp5O<-9#uD>2nIn`8K|F+#mBHXvhk~hwHh-UBd6t&Sxpy*+bsL@@qn_H}Ri$7RB7q!nE<r7jw6oh1Ju}|K2)vS&4r!P5yKJ*zuZD_6*yUmM#Tv&y?;Hc|Y8(agQkbIswUt$!9f^e;5LEc7zV|HY|<YNnHY^2ii7Y$Vl1b#l?xI*QUO_G5+%A)b+DtQ)A_Jt=z6x+wBIx!Nh27yww0f0U%V$9)w7>GTnisUH2R165Wcyv%Qi995dV#0|Hx74})TGd=M^`OSoAxJ%_-_RB||*iD%L=FabkHfM6Ax(zJkv)heFnn$;438wpD4%viZmBES|VYfi<KJe?+!Fs<F^6Y)W9WblC^FM$Vyhs6{G*s`*p0(sMvHJ#kdr&fvlPD3{pNsk|yE6bOTJ0{L^Lx=9DGWcIs4d0;{LiULKMkQBU2=repCcy1aRixj)JMs0yv71)vwT3QPnQvaqI67YmN{*$xzTm$)Z5_xzEb_j$G>ZIcHwzs`#A~w1b|zs}m9Y3Iu&#cPKd`TNrZJj`IYMe-Hh6e({M@nT)L1Y%TAOS_q*j|6tIkX|CnrabPPZmT%cHGIqh4t=;I-UpR9cNPpce2MN@ggZbo>&{8wUZM4va*GQAFY4$tylh-Gk;Q;zM*X7oqvLFsoLAlfeJWf$Nv7u}0ak)xcH9YxeQ+pjpuZ6OC3ZRVpfC4oEUjSGo^zsS#`B&`V8uui-t~nAcsoKpPIj_>pd`O4qh;sN}Z7O9TJfc8j%=mLK^1F-_i5rKMR2x~`C3;jOM-ZR7uXe^nNepkQs!*tpexF{i&Z6&M$t?5|!QEfJwo0y2h{uhm~II`>s7e+a0V{6E+_TPVs3G2I?)Ry`3T{g2jzZ_&~rC;-~f@LfS{jKnNHQ?V5A!-0e9B|KVnPR%qgpPoE_vUPH%K08*P8LLgTn{(q;I6g7mI67IMo@|5gS-BhzDuDya9019$cpy)h1@P29g)iL+$){`Ua0Z+UuppXP4ijteyuNRi=-inVn%*a6-zr&XyiqbWq3oIf-HON+atVR<I#UY*lD1Ifc2#x941b=0HQ11F@i=YvP<Fyyl>nN4N|*Diqp4U~&R1My#rs#l;bOM&g}hBMoWMuk8QPVG^26>WB&5o|(=6#r*K5zF$)=$!TjY|L`|j-tS1C3Euyt+qW^?IW=?)UYR$H<cwmpOV!3(?(TR?XY_7&;W4O#X+OzDReMl5cFY0!M89B%t2Lty({MQ01yW4YAPJdDH?7uOQ8?C_w>4Yz&q_=K}CS2;CXn{2ozXB%^q)roew-3prZQnOa7df+z!x6RRJr5duSfYu5fs?~uFuHE-s@FRYRRF18)G%`pY^j{@X5SX5CTb2fn-ZoXrkxb3BG*y*|B4W8fdm1wdU_L{GM<g-Nrv|T!{94#o!+xQo)A&k@APVgXq1zzPB;*e5lObb?;hBm}5{K?c!Y1ulkUCXVM7O&K`~mr2uFL<qcbP~TxcP=dmajKn95vQT+VgSwt9$joF3mkW?KWHjQT&^0mDgwO+j5c4JI$s_d)<a-hC(~tO)a`LlulJQETDu9Z*)5pwmg{z;O{X_IMb{+-55dK($NznjiwXn!6SuKDxCrr-#;>VI5GH{lpAWh@^no<G2t)FHDH{au8q~fX{z8H!`97mz2eoXK8Tvh*|s#82#_|YH+yC0Et8(7yq8Fpt-^UA_7G>mKLK_DK*2y*Eb=)?F7g6h_5x8hM0^6DPYoV!B{SFg?3UVH$cDr{6@9$*9Nsc$tL-Bqmr{e3_|QE>Q&_ZI7(O_a68+H`z<+5;L+3pH_v>d=F%J&w(v<p}w=+L~+<HE${C#!uafMru@^2R14=;}UX8O(b%F-FC|J2G<`V%2^L9U9}Z@9qN?k?<&_8eoj5VkjjH57$X)3C`+3j1W}9@M+Ek3xd5LL2GJ^&g219~q7h=Tj*_YzT6}@EuD-GA{zrfeGpREHQi}7w<1-V-lY>2;Z)j#+ndG7(vMZ`Gag(g^P+&p&5QS1CzoEzA!0p2Hp^&lLjYYB7jqI*-nofYo!Lsvmr_}xefOKcOna1W@NaS9Jx&dx|1P<u}J!4LnpcfQbQl;_VVaVK2=Wky#=s>ST+3pm#uDF4sDU5`Y*k+)Ws72{px937}|Sw{F`S}=Sk+GQ~d4o=Jziq{_XDQ<5}|c)8kiWY)>z~x)Lm%b8lmT{w5A3QF8bbEp)lce)pG&b~;_|tgA<g=Hfv9m~Ep?D>z{vsl0BIw+1;@<TA<Od_Dssn@SdP>3kubPQ?HLEMPZS0lkI)1MM8?Kjhgu0AjQ5ADyV3o~chXd|;2@YJn%zC|`0}0fm)jG*yXA0FF%<8nSdk@hV`2UCNPIA*>jN*bp*cB7yw#Tv`+hApiLA0C-`7i+H5}txCcb&~*6&wPj5?*iDE4!x#2x?1Nts<pIyp9hEhaRvt<BXC~Ov656gWEg59d&i{I4L6<XgqvXSriS={t?v2Xdm#4ol3OB3#x36bClB>b<nCk0G{?Y}H%HKd6bQO}kAFdUmTb*~A4_!Tk#4hKQSXDjj<YC*~g?sg@ogeAgB*HsYna;#$k|C84itr!p-lxk*Gx0=h5C*M@I}j6*z_Tm^TZRg_#HB~dzCAnHI5F;DJJp^WtAxD@v``46*{HxPbHrc;AX{KWp!0wvFe4J5(~xLs7y^rurI$U5QMRMQOo2tfD_ch(1ACE+Z~!BlO@RC%1g?6jFw{4X#OCmkw`wT)=w~mY%`g#74s0_er?dp`Vr8dW>1Mr}VMi+vNNLF=3#G!Zmrm$n0XTL^E3DriTUxMRdHAg^Un%9keR0~-3bjhbHst4LomY$YU6o%|MVdjSi>%p}COlh<7p~I9o3gYniFDhmo*tf0wt1wg67J`JSCO1tlFOw8o)`Ec6F&8N`Sj4h5rO9fKHI8!HQ$+O`xRF+Kz2et86R*=X}oToIo3WtR&JJUVDg~+Vcpha^s*f4cIW~q{)F|EJiHciNu3B<xMbMUWyc^T+jJr9b#&i%nAq8>4dw!hg<Lj0k{IcSZ`LuNihZ7o4**+O3-?f>d!Ti-y1NrvX9uTU(pgj(t$k*zgu)di;k>BQ8^E8S`2F&{E@tc1YNKR5K3{z`r*BuScZ8fbl0ScX+(LXksM-d4ao&5iVBJB*HI+7Tu>>Gf@`F9T!VUN6=9A(6!>hP63#(Ew+JT|FM}hcKS4Oj`^l(3j9V3XFI`U`feZYUAm>q2d1}?VBR-+_LHEq{aXhIT9Mo5<(Wo|5(Xt=Ga4WzN*YZJ|K3wUX@(kNHTWe~m%hQJUB2D1h5*Ba(w(7Kobp)>-Ua$LhL89<qA*U${i){X%R0sa@bY(AGvCx>MLLhO9oSAhjRkZAsATcaCP0-cUlE3;onVJqLau^j!{5yfY<(;3cEH^7%5WLvVdlWzW3@8&fzS1p(8j`Qq%<;665YvE^_a>-18_xe;x&NaM}Z78oUmtUT??nrsslOTy}SO_=vr`$69g$t=mGO7I6K;}qVRs?umQ99dY_wK;9s!3<KOm^^aK9>RDg@F_v%%80uqH7odc;iD5*iN=9Als?7IbKEWvRbmSii$|&+O^X3Sb1)$)~cGv#)HM_;OMAvdbR>F)Y0*JtqNYi23r96vmOTEKLA9wr8+iI32*3%N~`m{sY;%!SHXxp6J`Mn0niWhU(*qo16N3cF@g&a`OH*Ro2!xBq5tC%5tntcuCYx9Q14RZgB5MzYM_G_HMZGWD10^x?=|I}t(^&qzg=I{B)a~(;b||<2XAK38yh_xSH8J7_07ZP(#@tvIMd)?U#YxWupcNzdU2#|=}Ocq9(C-jQh^I=lDIAj8_e^970{iggpT}KF`fRdje0^TrjjFwFACu3xD>5xOFSVG%mQ2Q3{W4B4FOQhOw{Uu(Qw82DX;3tmM&qrm`jZSi);qQbjzD<+Gl5itMm2KQ{IJ>qjRJFXuH;K)y75}HQK#N5s9%NIH=WJ&!bC#u~G;e#W$s9#Tu>J&9dVIO$Gk1DWLq+DM*DP4_K6n#|F84eAGwvK+YZctdfg6siDPGYy+N!)>FjIo~@*#Qfy~6bk8rZbykVe=m~!S`CHn>YVpt8XLT`Mwv~q`-S1z_{`u{R=hMosUrj8ZHIMRxuNKXf2QxZKFI{P@UaZ`gc)HadHLjkO-Iz87QO<*CadRcy8aMojF}$N|@aGC`W{|`FPg)&&YZ$deoEtn`C}sqXwtvWCfms1yf)?(i0Xzg45%@j`LaVMmKhv73sppSX=Nfj!Rt!z#0i~0J6Lsh8Y;gIgbLCiNezGyyu1$_N+I6Q^FV*UP6?{h><PRtWt{EcVQnl)oD-fC)<E>J~kxq`6PLBDLb#J!eOx3}~Sgxy^reeFQ;~Ag^l0+L9!T%~^_SmSUaWS0lAN7fs8hokaH8t!CL&|2iLwg$|mV2ZJ-PO%3Ie%aa;flgNg5K)d&6f1Hy$gC_<iYvIuU^kCXao0J+z+cqAJl~pcSe7|I{W-WP`9LtZ@jzJT)9}jC-IbJg`1ciY`7FE0GwQwXm2OgeDDjJ@=W5dOX3+Jd5+KA6@|wJet@JaqU4Ok3fY(<<@iEMmhvhQ38vXIonV@HCz4?zRiW4$8|(vjTl3w8nd;S3jrnow*l202X8R>g*AzpQGqHY^i=CRV&&<?MADb9$)hbo59N3kr69l&JTS4fQLG8n^%MEMLm3m+un=H?af!d>!GY~s#i!;r3naoa<3F0+Ps8u{w5j2I9WiFi>0X|HWA`!Wo$)BHfoZ-)&gugSjMu1?8AMLS;>Bf&N_q!AQEL5~OE1ZaZy8K*wuL8-@ZZzc|_RkqouI{KeX3amooB96P?4y?Omf%}%{`afLJtWr3RnO9wZr3)h)TsPBKkg>>ZZ1Kc0^QCIsFAWl=>9^l2`&wOzSxv+OyT2!B&7Pe!NFu~0OA-GiAX9cg$ytXr=&U#27R+E)g*}S^1`J_de}`4&E%2`LZK2HN`LkvB4%dBf_B{vJi{>+Lzf&!Rm7qs30MKAoXcmEqL?G9Y}uM_VB4lp?|YQ?hy0U-*&&)Es+YYsIAxcBjH|v;t2mx#H+;KU(MqOhKwJ#GhzKXAnmXo+#S|c6A)gWo$+|1fRSU-h;e0W-tjVi1W~ZqJ8rMX7Y|=HGgl)VTEencPqjxsPphiLSpGz9K-ctVYi%Tl_-%7nz@s_Xp&!_N9%UDt6OIG6RFK1m<sMZ4@pv(7K|9@Lw+TAvGrulJBcjB_Gjg+`A0Em4h0D>U6lOnZmmSt<REL)Z(@3LLCWNp+g*-lj|Nq0I)RZpi<RY_HPJ!d}7eC;`B{?puxOG1#Gb8u*irYPdQ_rCl4JdHcqhajW^`UE!d5)P(>4Wt?0X7DwRn!=(3Vc%pTvO<%0I8q9E%34epq7qBWA_${sJ`pFeAb0{yo@q##6s-Cw@YFMOIFRn{oKFz%M1Gg2w`lSmLrp}2xLxW^;1LjpB$EO-FEkaUsW@<%;MiR_NRly8WHb%td4L-af-e(}^ctvvPzQ!p<za>sVs2=;v~H#KR7%mn>gbSLLesz-WT5n9o?;2G&%>j=nyCU~gb{YbRV36c@v*W_-|Ur@Sl2Wj-G&@wc1sV80-)k;K`_Cc59EI$@Q1DboD<g(fRwu;c!fJ*$qj*BERjEcoaTt2X{Ga)vNmO{4KrIZxhs+jdibBVCUgN$XUw!jzg^63&8C+V(H#=swo^LWR2(e#4hv7>OO~klx<t>FEbS|afwJhQ{2fv6H8LI~@u0{NdXh5~P6t9r^2Ll+$))P~WPd3+R5J@EFnS5XbA1*|G$ei>+yc{rf@jEwMD!*eE{D45K$k)jz?Wy~1n_@=0gi+N(O3|};p96o1`H9$fx8&=0S^jjGg$C7WuWST%cN;MSU4c(lqRS2Brq;Xg*VcwW+zKwY9cAXCPonCCZd+k$yB6l@>vc1DJ&KZgu@<Hrht`Kg>c;4ZgsUaBo2<caCn0!+*8bG0`XL64L;j5aYv{{q2+&q|Ai))O>FSYVu}9Y!)-RvW2Vh~T7Es9dRC{mMB))0eqO=9-W<uRF+-J8BLDdvYX{h0GHy#AHj(atFTlWj{tBH?Jy&iRk>$a}vkB_O7`ZaS>2xp_>@-u7l~yu_oXe<rQ!iL*Z$X==XKoKzcgM@))l`2@moQxI>;z8r4g~Ur!21UvzGiG>RK_0FWSM=DdMhMy{?4Gs6OV?lSO|@}`1~G!zzgILhp*uofdMS)<OGp|1`+dO6bZX?bzL^nN-=MMuLLfMr}QLi8c8)NrF2!XJN&U&kfShDrn5?7yp}5HVmROp2E0T(WNBhCO-$D{&gZ*J<9jmqPDtzkCy>1Wr+}v3&R|81ZB0YN&dg?&+|Jm*rGa4G<XfIuD%0Pd-eREtnJMY)m(O~SW{pR5^t-L<m&?{#E%C+c%AN6~%tqGl=C-G;Wg-d@Z0!BtATi)r-p6sH`|o$=QeUoUzk6Z)!_(CJC2?objCy|#0(v0!S|wYr<|;+Aw`5idW&t=Ms%Yu5E+iz(M|rP|MuXeDxC7g>;Z*D)O&r>-=0_;O!r(wv+O>WhMBF1`f1vGZ(C3A7rU5T-6djxgzaP$jAuJ98k4qv46cp?N5;(;!0pzp#>TKUsJvlR)Pswz>pcop=lqMm_2?K&Y@Ca5g2lh;oq2nGb*h64ZujhKye`TadZ?E<ntd9;}vl21Ed-X=BXUm=kaigfAkxx_|fSF-|b>x3+<HI17fD_2nMy`v@VwwGyqe(H+b*HBMeq;1iAAK;Zf45!#*PY(Y5&pIi-kneHuGAF{`+VNqngjk%3<R?~wz&uU|2dfu+plgdR)6)ncJ?Im@kQ>}pVxo+vixqT91nIFV5jL~Z`rC>^ZAU*$0Jl%TiWmG4fzH`JyY@U6PDT(_&p91$?fxYnUb+5uQ_U)BR55xKnmt>Auho&pE%-)ZJDLpJG$Gh`vcwH?sf!n0@k9tr?bb`1t))D;NVRV7>>ofo=&h3AdC_O2KfKLtEm^$Lj`_yx-?qghl=cAJq_$Qh`*q_8|<Md0$e<c1OFF~M}t9M1a^6OL^3o#n8}O5<%w*6CXwxKTW9ILCb|Xdv|=8#G7o6{8L`{IQBXuVgvLVc94XL0C$L?gh4`OGlU%s#@nq&#&*}@Q=xQPU{d(<b4nLhYe`pNO^zj<cs2u%zKE1PGJS0Lp1PF3TI0eHJt5|F>>dl0@!fk&q1>3Vk$5b}H(94&^C?4pFhI>p^NNXY!_9<QMxAEv3iQC~42tm~Twoo6!W*E^XNQI4&)G9@myq-chEOcBO$B15E_f$Br1L1BGM{MGyK;fNjeot4Ix2?15y2sP$>FVg|@q#DUuU+Zty57-o&F}ZZkhSA_XUA2)&znfZ!eJlqufWAKglX^tWn+FMJ6U8_X3JJO341|R3AIeeBLRpuLjt!S&I`j)0=o-HqOd1Z`J3g0)_r|Luxq&Rgpy6zz!qLT!d^h|Q%zeSa))BGEDlk;kRoCkSpSmvI|cGj$5TN6n5r_IBmb~5@Y|R5)l_^(BA;cjuXiU^E@q}uhRko=wRZ0S`y1XOa7aNyV$cKtpPwP?L4R3{jHancGcl$`>twhR3l#jGTBK(n(mfvaKP2%zL4dvisuXkQ`EYRU3jF;<{6;iT4ti+sXSlzEr!WzCs1YAQ#X7y$*zV3$Pgj2|T#JTq?=^o{o2RqW<86;df*?lbIhtcB@EjQ8P^i1R>v}ZkO>&`nN$YI;JD{ULKn+d=noFhdh$s@7l$<yC*>USuJvq^r&!kvG6Id39kXfM~IuWBu%&xrj_<cS+7F4-#MaL%V64iZek)|8GU{4V;5QmCwA$ql7TO3yt$^Qh>MKx(DAbl-7HPi_Qz0h}(Fkhs<2l}53WemeIl<oWZ^+Enf;}3xR)A4V1Zl!nvjsPm$=Aw15VBIG|+b{%x4u1nS%HrEJHXQWU{XH|0$nylT1-sB;cly4)Lyi&QFB%YoJxg{DglR4TyhJ9~)2>q3a4|JhvkV?LB`Ocxa-9_g2(X~alB$S2OECfkTu?k5U`PU}7ZuK7afX&mX^NH<VHt~Naw&PJqRowG`%AJaV&QO4I1&s6yk1Y6EV4b`b|Mz0s0dgxpmX|bnUP|8tX2SyM>((RDzMoR5{GS9@hD9D^z?N3eIAw!)eHQMUXhA)F&&+6B@Pj7!wM{{Kaxn=u=vu#TSM@7&FZi%|K|SZ5%(5QLEM?dZOGzWk^boyvrHmn=!TU_Zr#g$-p_n6xE+aEGl_4uZm0s50b#t%Y}_#q?^sKT=oX3XGBCp0X0QgC*s>V`Y)1%U%I&}+3((<^-r~fjiQltZ0^s~3mpB4ZIm5Uy;rDo|=<lE-z9ECEYcY!tj_1U=e(l~wYO<z{){N2K4A`q6lHx@gM#?-6F*zkT1Sj*fD)F+wC?cCuB|}xRX$Yw?+?%@5pY63&JPaE|v8c~b`Ens033|gpUjhp-i8%0oGKN&jrZZ`97QiXUY9gV46$gueg=3KbI5j|<1$<o`L#PtN;t_BARVC={iv`Qkz+kxh34tHd%mJd4K+0caoL01E&VjXeS`#7wj^9G`JiDVFnBzAhcRNphe>w&BzmYa|mD|0a+Z`8<P2s6QoGn^^J)O8Ws%8|yP{i%U{Ndf)gG6MD#2YLDJJ?~Wp~?P?z~$_S>;m=Vp$l8=0uH}D$$Mb4x4#4qitn@0obX^o8`9$&_lD^1pU)2_XKP%F?kXgSk%Bf{0moBFt4uwojFnS)o#m+r%fwWfVSuiV1=E^r=)l8gv!*=OSE?6MH+s_#Zsr!oG80v0yrh6Y!|S~kj|3rZTh}#?!BvTc%|$9RQPXDz46t6RLh&3N%m!wc26m?FIz%(3;D991VG0wR?pG@knF$AO6XCb8w#dOw27x~j1!M@2=66~n4%u@FoP%xJ_YORYHzGTo#lJh7=IF4YC?gjB$Hv${zN$R7u>bX8U}KEGmyGP+&+R{|XQa^XgYwq2`GAaV0kvZz7}#@U=M+v3SGXI`<j}=;e2JI_A$aWY<P_e$yEMEtH`vQX)VN2$y%jn5Utiw;&CA03H{(e>l4GMI7GDrTc`2&W{zR~?Y>Kr)iY7u9EWU_f36dhG>0&AcoOv;=Nd-%<S<>8)a(_a<S>Yc|)zT8~>G-Utrya+`9qm_XB9atES>iG&YHC>TH>sk=GFT8OH{f%^DkK*6bX^Bd6fgx6?p+zve)W2&R}2iryY@w)2}!{MAw#IBV}V01C~O5pJ(&{c<loMb2Ae=h@K=BpSeLlj3<>1V#(G}d$^Gu-=;KuERgL|x<Ds86$G&)wdr=`jJ|Db0pc{O2Z@Ih=_CFopf~htfb~4zhR|iby690l5^T&;i*#exT5A6xQO^&HWybEdi9vNI?$$2U+_FO-GHT><t*gtKLXK4@Fb*&_Xd!^`bI#H4179S6E{#@hZqxBpf^TRF_BdLgRVkHF!rFmTyL2R2db)cgRjkPjLwXCM47*BLnQuy*zQKmvce>d<m1)c$y0pfy`Qqa{TOYpGsAq2t);P&)%cXWHM1NWmZ!!HeM$19aSEmR2g?1HT>*yEo9oVq=>!^1<4anQZa(PeqcO=Rg}X$MOK0Sq@pZmxj;^XUXbgl<&1-);_X3`z&LGym2YTxNn`A^v4&yr@Jnh6?oO)<R}?A^U*Awqb6W*ryPc1L3C7a<khwth*ODwoulZgNOkQiCyQZ6#}2YLh~GXhs18hg7aKL54Qd9Z&v>O{n*Qy%%sH6C#eZCT8Mbb?&}@xf7jK0g~fw6hsvf(YnoshlAaXcJe?w@G%=$|`Lrr<1jN%z$vG=oEoLSL^K;{sn}g<5T`6g}uk%`h!0~vPv4`(enS;F(D%G14SUgJG^+(t|dhPFcCN^44j^&w}8XU~CanF@!EZ*R_MvKcB-U|;qf1Le)D)VUbLpn~8+2bh(d$76vz;pNt3*|4cOJ(kd(`lX#Tj{hZV!wDccy=fAObl)E<boXj>eYZuMKi!QOYFM^YilmEL}Obtc3|@#xw)q=VSVql=62moG+>kL3gjDxsRg=H-ZtIWmJ7F4nGo511rK{vHl}fSBH}G8vH$nu+yD6WeKC5yD8=UUWIxlLjd)|7Z4u9Bd6k&#&*f4=7EVShz>HeJfLa=GB5flJPJ@(5iD_K~rUATOu(aNyIn-<28qLm(>*X|~@Nq2akH<nZjWIM1LB<U6R=-xafc^ny7sSpW=Dp_Wyc!Mr_(ZIzlPjYcHtI=sckD=zT@->{w19UU<Zw6A<4LPC+0A(6yzLOUqc8<Qz2TXKJoWAIO_7RP>5Q2aUd?3JdZ}%d+G6=R!T-gJx|jg|zmZYJjfL#yjB$^QZQ7N`9h-&I0e^P0;O$=|9(8v9j=-*QY(8|YF_Ax<w6-R+k2kI3o9Vsz0^$2iS6GgWS*lo0V*mZa>)&opV1a9s72%IZ3%}pLWe7omPgIMk-kg*Y6TPK0u(Na`2*h0}ntjz=DQDCQ)<AC&X#R9s0_K>dFiqjACD>D1&S^J?)6=8U^oU8tAr=tuqhx`$f#vyJMj5T>DK5q(B49-#eu&`&{$&%9OfoT;;}ynh#G^ODa9VT6Mi_9WuA1Y|tyX+T`8zn+mjKCajRcEOCmhT_FBaMF-`{44aN5vKMSgRq@c96@r3>#k;f@^m>h%aq1~Yon)cCEX!rMu08OlEnE5B}h;7j=bEk;Pk5TJVK5yOu7efRsdQKkFW4=b;Rl2txDlZt-*VpxuOEJI7{Qr3_}tn>f=wEmmT5s3&Ftdzor{?E7TcZRhjkAY2I$fnErv}MXkg(_wB-m+CITh&6kzibXwb0fWGIV)z;K%^SDQYxP{L4Y7ui(qx6u|7#k__1)n@ADHxRFybjBQikwTT0244UuB-2naD?wU>x7B*w<WDL(jU!k8*EgJJJB@Y}h>u>i~{>)bmy=8pWG%ME$zhWTxct3dgK{r{Sy?-uAko!k=0NY>QTy72gh{<uKAOA3$7=+Tn(<<s6LvjtU*rjo?wQf^~Pe@w<3EcEkjdb=iQ-bM06+D)qKCI@fGY`?#Ib;K0B|KryygGQ{K4|IOH(*OCbTp`KTE5&-XXl39S+IJt9zx!fQz<rj=C!*b7pFXan5~W;fuvV;9Go_MQDyIv1y__>kc_W|Ed-Fy$tMr#sbK|+0(e!9vs+5x}C0$Rlib&;5sR$HNMyZ#<sUV`E9yo9ftSw8zIY)u+FQ-K&D$+5D1%X{S9OzL5qM9L>##2KXl8;>%BfeoKJ`s(qvBIIq9rEYnw=I*}g!6S!-;p73mc}iA5Puy=?2*W<an$_^_m_{e3K=m)YHm<ESt<SUNp-E1_~S<9-K16yU0)kl_MQ!iTx4fCyECn>QZd-@@CkYP1@=$7!|D<P9sFN`os5Sc59<$0iSIujy`3RWmrGwh9W83iL|?gHtM*s2)l#;vVwP3nzyIUC#`NT}$!MUXWQstNIp9)Oa`kGyx17sZYC5fOa56UmmMjY~<fUv{?kkxiRby^6vpAKzIg%}9lfc6VRv>Gt8AIV{3<S2JU^fJf0X~P%i$_B#*#9gNm|tMvgf$ik$O3+&uC7iQw<@tG)5fcX>X1qIVv&(>XgcWMgz<aAfnPuukTzNfBzEw4YCEDx=c7eAm%q(2e=O3k1p0o3`SHVyN`{`!=085|s}gN<M&N&L^@3CI<#Oe#)yk`xw58#eE^gnqwr5k1=s1)=n{e|cxY>mc5fH&eVC@##3^5rAtc~h_d|v!^t@fY0<0mV%f=pKOsY+Vy%Nt|$!cf)hE2VlZd4AM-xiX$fbCq1Gn#%yq)7M+H#~4+h@N>DerV6>VT+JIpHEVLD3@mIeEn0>+STUyttlPuJ%y_Y{WPpe`of1t0L}y|G4+R5W*h!v<!KqRl;$m@-e<V)hQ7jtpcejI3x2$uwdb!sN##dV-vqd50z5ap(w?iI6l4u*Yg}I<uz;&hw=oRn;?RiHdIY_e(_xG_)e|*G~kbk+r{`vi^%wrjiSs6`z`K11b*8|V{$aPIzko>=SIjFK2h>Xo7_wHVH^S1UFC?A+ixIicBP(U_eS6z%Gj)g*~>CYK9PkMj9G5)9R@h@JEuz@zr+eJsh3>L|!xRPazR;`g*cC0@)SjprxhNa{6s?}f1_m#70O<>5V$R`qUzt`Iy33~DxRnG_&4XYHCYA#tV7+F&(<+QQ>;^bg%w3Y!eTG7%AS*?^$u~gLCdBxj#t*iaBpsy<)@yFu<)N2$2hr;Ix1-uj)(IvXClpHK8c`bqUTvtQg&p7rS?3v*YfRib*cJhaC)H~YPNbKMq(GzFSAGZi8j$19V2Tiyn@Mg%rxm2e9{9#5AW0|axNeUZt*4sXQP3E^`YEB7$^{So{D9cJ23ca=3+nCEdX0QX8&}fSKz}4A!)WQNqQ#Ov$JJ(J$vn`PK@%SJc88aEZyJLw?JXe_8O#Hz}eq&{T>b@cd+J+2jVMKj+tMp*9e0#JsQOit?R7UFNK-KImo510x@Bom1SKH49^HNa=Kc6cFd{-j@Pq@cJ5@91HW>P}IRI3FOT;;q0oS$kw)mO2K7M#M)L#VxEB<StwzK+L3(MZ7SX%G0jB2hn;hzeM^-xT|^LPm}=A#bAXO2O-SNrID390N%TENU`zTUAHAV3U7PB_wk=nc{kamZ@nYY@jgU1-+5kyZOXlKP(Dd#LTEUJ^6aZe9_CVOU$-JujsL_x5x4#WoA;ELT)aVcjv6fEOux!KER&OW?Gd({dFh@<p3+WIgidm0|;qC?SMbcle^H6vEU>&ByKR``Nzg$KO26TR9^G+JQ1!0{Mmrl40vQ;n?VI8d$sZY{BR|k)0C3I&5Xm^pts}i@vu*TfP^s`3l}wNtUr@A`Bak07{LCfK=3tE&(%svmB+w4DLe|%!+6F_2?KqG%=m)c*So!)9&Z~s0yq{<GSS(p^7w{vcSz4;o|~~CP|@2EFc2aH9svnA6=~C}MD7O?FM0(Iq_je?;}!_^g(v_lnaJ3zeB`<W{7>qq_wy1HC}i|fD!DdiJuNZ~DY42&*ZakP`!Ls^A#%V0Rk(K#DqGXWBe4H@^1x<;LOy^4d+Wp_C?EbexTWl_V3Y$n;n-7#J!4@d^jKszWMM4YGt5w{6n-ExM-sIsa@zuT$Z$KNxB%j^j%!tozujj}4CGBEx-_b9-mA_Jiq$mUXAqOU>f~_t?o_c>OqQ}*xuEAQu+Jf?L(vpQtJ+{mq@!Iu9c|%&hbH1li8VBKX0$L+RD<2ue7+8F92g=dGBF14#J$&QSY%sP4n=xTu+K6C*1K?)9i&Z1&s>THP%P|NKu7u8xDBWfK&^}HogDtd>5RlgKs;aM@UutdtqFOF#lPDa_~upZ_$L43@$AC5D)W)emFl~x^b?k_Es-t%7Og5Ox}o{U7D^s<$pkm-!BvD#-{cEm5z{NIe;u*RE=zt6LUJ4P`~bpvQNZ3oR%HR=C5}fTGS)RZs4Pt6Z}+7t8Kr6^Zx0%G#?y;q=17q@lvpKi<g84knlF^JYRR+*l$43Vd_AA;&nrCP@pN7BbX*Dhy)1>Nl48+R3Mxf~JA>U_R5T=Dv7*ZNTY?n#QSH}FPsbA?3i%KrJ14m>{0*cLC*gw}PUHwVss=eiZkjE0!RB+32Ri(%z|Lhb;Qvdkf2@-D?dItA4f*3@_V>@r|JkU&8|Rnx_`$q!_F_n7BOA-bcQ=j4G-flu!}O^$&4J|UMBL3qaXF>u<jcrLBaUgr1p}FgDTwOE!s7cL3&Fj2ImlKIIgbRGCpl)xO^)sLbxZzstm|i45g#k-w+3@V6=S$&6|-`&pp}beHJ7eevZX@0T+C<+3xeNx*k8#BGdJ=xLsms&d>udcc3cVcv|~{pq_k6o!IC^)Rfw?H5ZE+J6rzENXy9Rjd<{FasVy2}bM0|WdN228M$&d{9CCP^_}4iR&ZC>}02N~P;eKO){J%Y&rsLknbNTlx`TH97(2V`ziS@R|e6dpc*Y`K>k0?n2xY@+pdxh<3>j{e=v58}jLlgjrK-p0^&FmjqmzMwI0OY#Uux{@NwFk6{1@u94d>AGbQ6nX+;Bah%=e9*|U0_xyygw3D10DTEc7CGNU(l+B)JUx`Sji25=%AP><qS*XxkOl?V$q(qhf~?7w{y!kO9B<{>G~|x(?&%75=W{@7M%LwvJ~@P?Z;zFi75Ddn@t=1MY|J#W%g}f;sVlCOUbx>Jf!v=wF7=cj*xT9;1^v{fL#b<$=5tHV<x_7jMH&{O5?{Z>JM+~zk~B%#IC|W(&JxmPf2W4SChc&d$&~Fyq$W+5T}COVhThp+H4DK6aU{icW&7Eb7DsasrVuh9x_QyYX#W`VQm7HX7*{Qbz!eHn%{xFKoGX;*v4=FTo8((o{0Bn8HK86)xk>Y_DFHOZVs08;c9w%yihL)y?LRM7sx=zjSByIvG>7vF{|?7P*+b+J8)(7B$wBvn}Zpm=juI*Y8G?tev*a_5d#SbTCTM_)8cqLM=fUCbKl<9Iq#FAqmG>0gc(u0I)4P&(&5d%64^P6{Qhh@5$OSOV$tB<&Kr#p@j#avVq#Sd|6yxF<zh)y<vHTrQek^G{TPCu*rjAhcMin@l~2nVb|`gP<n^Rus@&;_ql@G(&CH?QA!c(fG`skqG{8d8z~2LU0P;sS5SJe?*}xlN$Okk|1-lbOH0t*T{T+Cut7MQf1Nx0TH`B|ljO)vz$w#-$@rocPe2HL3NyjED)T7zLgQ@&@foEggR+1^EC6SC3e4VhLANJ=kO$=BY{T>}{w*q&gemUZGLakF*{l$Gi97m|Bet9^q_!`<@@`p3vfcq^|tE7arX?3HIK2pVlB>OlO`+Dc5&SNn9&nLDX6nE#dt1W(nLz^wSIaza&+SsAPJL1lBBMv3se#<*`FP1|b05<$F><!>hT?y^~J-gUs<Ih9h0UJM@*k|Ysk=H!!qDbgTQ4tuJy@_>)1MQxUs~uN=mhg4RaUU0JA1??R8wq=^GoH?P`*q&ine?@nrRd^~%<a)kDJx@fUq0lAeUDH$%pPNt8Z%AT!XfiQ`^4?`JJ~k3@^SJ%M=jzNwA0WYgL@T3Pxk2O8<Blj<G(+-$;5qDTI)^A>vQSdA-<vVt4iqLmiq1fjfpa&%8Vp%Z|`KcW>PCO28SOR`h=t0J?-dfsdVs7I43FRUYGN!1XLt#sr@s7J8iNPHi0`}jBg7cX`};|ak!qHbJSqSXDrWlU6UnB;z?CuWtkFywGzm1`_(0uy+@N1SZE{`&_bO=*VRRmddt~3iUR+bCWc}?X1J@@l+y~+7Y;WV1~zFh&>4d*{g8db=FoIFRz%oI<?z?Iv;9caj%sppZjR-3s$<|o_R+6%%uA74ERx@!OmbK#YbL8H{P%C`zgbQ_mm`1O9@-ui?~2jAx$N4Vf+j>Z?-hXm{}^T-kd!C~_6Ie+9G$Bm1nf__g@4YC+d}Pjd{p@BHfxE!f(+6;;1qysAC3&e3t436lbcHb6Rp@9L#BGVVxA6xC5)t?3#>@Qb3Glq5^K+Q!-~mki5c~EKZmsGw!^?s4V#I3o#Ur4LhJ6C#Xwxc+1^)^`UhQmEix>J-SWsqss;4CJHy~mxVnQc#{xR`5uP&JyL+QB%Vp|^_cys{+tLl=<FoobE&Q@h|8;ZVn-_&I7OiJ_?)ZLTX<Rkr_}*&o!QH|`8iU+D0=sXsf4Vm_V*7IX99nqJq~mv;cj&dw%eier-5T%{&gFk9@Ovbjsf7Em#n*r)i_f{vZHS2@j$4XH#<7?X_DC`*kl18Ab}Eao%>z1nz?&uac+QqEoY*=9ZWYio(EEkZqi?vxCWI=oI|*$QjNG2{?}@tFP*)G~HeI=8cb*xkoe!$y{?VPIu-^|kxPb%tMrN0b%wNuC_^4;R#D4X9V6Db)OejBY*JrT6(=zqjjnTXq(KRWZPBxaydvlp(D!xf#Z?NbV6+d##mm&NCcjXJ=`McS%&wBt`TFBWLEyc*V^$#+>&5lq=gv7Q~(0M}(Fv<rserOkD_XXw&M^!?8EgJ6gb)8E5akDuG2AfB)EuTJyD#ea9Y#g>@yN3aK5%##Q?ex;lNU4J^j=u1Fi9eHgC|G;g-(k9REU$AeARt5Q39<-I@!if3Fg9cgy{@nitMs2wZwh4GFw_(iI(|?-nolh<;pY@SE%f~6%?KL}=qW9!vOBBg!v$-ZjBHW(TOzWVh#j`R-eIfH2lbh_Q6M0OBu8JMT5bi%j+=V!Cy3DJKjt|&MPfTY4H9UHCQZgclX1xzx@l3vKwcZNHEF^g%KW-WzGX1r9wXlXB@EFV3OZbN>j<;o@^zuEvtP8?4{<k#remSN_JCdGsIj(HZE^CSj{E1-UmX48Wd5B+fuAYByW2=|D`n<iKhE+*C~fLloqu^V^}5dPNbDLLpA#a#c{Lzmv6ODANoHrIus?4-u;sr+VY{ueyF+YxUg~Y00-MYN2w&uyWg5E;_1yn&;paGc6(rR?Tk#&++rDAzpZ%u%ZOhBHCWxDp-H2AE>2U!gekMRI0XqO~ALGcChO*0`Ew`3w+8Q_tXWJUYXx5-{cP-C}XqxPnNZ+>n%u8XfTO+w0QFkJ`rH+^rmR*;aN4@mFe{ox)LYa(irNkFg>9rcOFEMK@G0la(dNs@u0Yf)5nb}({H|DJ+I=TlNNXQ-gdph&%j$`cL|Fp0WX=p6a+hFGWyjbj{5HA*yZ6n)?0-zI4!v>ocI|k{@ojKGb2<roVKG^4AivmHN!3J*z;lniNfLdD=jpCxeg=V!*>?JsYD8Y#X?n379g8W@v(oX)tooaBj4Y-{6*XamyTyX@8cSO_cBC}Ga|Kp2!5sz4DGm~UqOs1dL*bRlgtAsYDwO>B(Te_LnWYW^5ou$&weEL2UZ7?>Qc59LyeOsrvu#fg|Oa5U0+c38Fu)JND+~Y2k%$y=xiy9I(6(hna=Pba30EOI=KYKy`$jTqIIN%^En!ug3Y!kwVIWI=Q)GM4oJcRyOb5``oRzXLoIo77FzmzmX7=z8)qR7GVB75gMc?R(KQImh6D_^9NXce4=aC#xm4+2zT>?zA`%G`31`nQiWNh)lr;%J%s<>T6~pY}b;VgI~d-k4HLv9{;8jH73e1z_({wQ)apkB-2JGmhC~6YlhKGsxnpT?V%ILwF4yZpeKB$e%zzUP?q<pl`kiqU&@Pxmp&fgNrqVOYd>k5n8v4L(rF-5O~I&o^n#h?j+BpsMZOo&?CB#@PWY5ZbvVIB><1W{{c_X8^CqR9Yx;(&i_i>a*6uu`x%+^EZxe!f6_mc=v*|Sf7u;c8<2kWa_D3!f3Q?9Yowvmn=6H#h3q{F=%2(MB-A6Eo$uU*BlA5wVGGGjMP>)meG+>-<>)9kPq!mCNAl;b(Kfh*yMyr)6O*{q+<R~_?|p&g+}(ljNoVGzSDasWKEYA%NS@9UXP+begQ{KNEP&7ez0Fy;3x8dJBN%T4X3oO@d^nk8LTQbCbj$p(Qu^JC;jJ<4okZQ!0>9rHSLjIAG<22Rcvv`CEG|+Jc>H+=akw<O!dvzi0?^q?22xkpOK>1EO|%(%Y0w2;yu^*}?j`tCr0)JAcOI!l+;iT8=j2qKk8-EM-AjO0(7ihD@8GCb_c6KD$>7d2fahS(e`%;l?9Op;;x(sOeC{c+%(}$gEiyma{Xc0drz!lqJI1Rzy=8Fw3bmxh|FAic<PvGq)a1nWYVXN|;yqjb2hgO#($Ap-G-2O0l04Y$;L+LtK=?=nHEhfov@Xv6cjARl4~5f5+8k|my=Wr~5$K82@#xr*%XR0!O?1n+(<APpiTfm;6MVS*dB^iX5=KwJo(D^S4u$(@IAxLMfQB9T!_{PHSpTxfpFYfSR5X)G7Yyyqtp2RVG&J@w$*!itU+>;X@wk!J6_|f6H||)=6tuqwHVMvg3s&XObr(>KwvZ1&_}|+9K>lvwgA46gcf9;*AKfRe5#>HLPNVxd_R+;QFt-Bvn@Z-A_wFRq+{eK=FV1dv8&+qBgKZDw?`(Vb=69#%kz)*_a<G~_yDqa!1^TD=vn(CXWUZp9znwGI2Dm+yd96^7jmV#Nrm}K0mw`;g@9q_k7W1og90rd9Wh3@82nE`GLQ(%ugMroR6NN`Tz)g#ch}-Nyz^&xnouba6_=FeuLfCuB{$9v$e5!C<;kFafx|icqh5xBWI%=T@9JLBwj%{_EPq6=y{&5VnV*=2}LT3s2pD+%kJ{RewBKeoIX`aDyxlCSVKCD(6Q}S~q{;NmXZ(a_b+?0N|F*#P|k`ldjzqr3(J!0YzJ6f>g$`;T2iEB%^jgdQ5=uX%=RZ(a2yTi9nRnVvV-~H%T*Ow%A=pu%8(m3wy>v;o-v(GP%OSrv@!`A&eA=stHHt-{=ynqY%Mc_oZ%aQPZoAPJv>MH$4V(t~GA3x5rc&OK6&z=sREo6T8qVkW=OFuSh&#Tyy<Ug7<zS^E*N&mqL(Ers{Dt^cUR~EY2&V0d%El)?_&2HP4&UB2<L8~r*+#<!kq&Gg*CoK@m%NpkLD9tD9azTgK1Gy)5-QT?g?%ps5qQ`kWMyZmErBVmX1PK-?9CYu<E;x&V*22+I&8BoaabzPBz!B`XGP{tcfBY~*20HeikAC^IIxU3ni2fhm)^<n5e|la2%ht%7MaxienU8NS6>a`641R*dpNh1zk)T@RnUAW}WWg4}_XJyo{*dG^MS@4I*{CKdHZlzinxKJE8w@V&fVVlI#9W*vLoO&<EY^<Z+>leQ6LBFc4&;MsAN&Pd&}<>&{>GGw8&bfn+|VuTw;(s0N=9Z*74{b?=~$wj6M?Fbm+J2=IdCU3cgnMGVE-rk=l3&gBAQN$OM~)vd*k1~9bNBd4vggEZ2V7+SuKg1mL`eR)`QZ~V&Nefw>ihb@=>q_#ddzc-JOZeMlbu`!Hoks(;rmf%>IUspV0hzEsfD&5hOd&WLSgcEea)^_gbpn?dLlwzUC`D<(~L(uYx-(e&EdHwqOBJt=WxP?T!jB$=vOr+FZu)D>W5wQ@6wM{8I&Nb=KXN=nlRvT65M8!-4<FJSee0eVC;ak&J0thPHLj+!+?%C6kRLx10|Dv2jaNXw$M}ncZ409xP;6Y5WjEud~NIdC0()Dj<27m<94jXOO2)TE_0Ir3^2H<i|E}r9FrQLxWu!LxYnrnFHz3DI|Xf+{SIJZLAyI!SQp9h}&I6`sBPNvXve`a&W3I3f~=Wpg-r-ubpV(parIf^b+!99OduMRJco!?$)e>mfeT*UjlO`a7h0D`OCW$5l&|^`Lwb*XT2K`_H?cxGk2BPH(R%5fyiY{L*+K^WserKK>r+zcKFOglnJl|XLddWJbtvjU$o6mk(?FYiNPJ0-~-T#t%~rz9Wv}UyQ%GbDR7+Zo|8t)!?~pD_ZW0!5O*Qz*zpS>7%rQ8<SIIxv|7L5&S|x6Tyk{|xO3ddgNp$*(pSf=A$PC@j+sN!cA^QV`O`TC7yVua$$vv;mn-aFKTeZ)&@e13t?n(AJ|7ZxH1Yofj{fZ='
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
 if F=='varn' and unit!='cle':
  # Dark leather skirt with bound edges.
  for side in (-1,1):
   rr=[]
   for z,inside,out in [(.73,.025,.22),(.79,.025,.22),(.88,.02,.20),(.96,.014,.18)]:
    rr.append([(side*(inside+(out-inside)*j/8),fy(side*(inside+(out-inside)*j/8),z)-.033,z) for j in range(9)])
   sheet(rr,'leather')
   tube(rr[0],.005,'gold');tube([r[0] for r in rr],.004,'gold')
   for j in (2,5,7):
    tube([rr[k][j] for k in range(4)],.0025,'hide')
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
