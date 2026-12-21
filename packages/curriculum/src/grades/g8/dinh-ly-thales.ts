import type { TopicDef } from '../../types'

const r = String.raw

export const dinhLyThales: TopicDef = {
  slug: 'dinh-ly-thales',
  title: 'Định lí Thales, đường trung bình và tính chất đường phân giác của tam giác',
  skills: [
    {
      slug: 'thales-thuan',
      title: 'Tính độ dài đoạn thẳng bằng định lí Thales',
      description: r`Đường thẳng song song với một cạnh của tam giác cắt hai cạnh kia thì định ra các đoạn thẳng tương ứng tỉ lệ; dùng hệ quả để tính độ dài đoạn song song.`,
      examplePattern: r`Tam giác $ABC$ có $MN \parallel BC$ ($M \in AB$, $N \in AC$), $AM = 3$ cm, $MB = 2$ cm, $AN = 4{,}5$ cm. Tính $NC$.`,
      errors: [
        {
          slug: 'lap-ti-so-lech',
          label: 'Lập tỉ số với các đoạn không tương ứng',
          wrongExample: r`$\frac{AM}{MB} = \frac{NC}{AN}$`,
          tip: r`Đoạn ở cùng vị trí đặt cùng chỗ: $\frac{AM}{MB} = \frac{AN}{NC}$, nên $NC = 3$ cm.`,
        },
        {
          slug: 'ti-so-canh-song-song',
          label: 'Dùng đoạn MB khi lập tỉ số với cạnh song song',
          wrongExample: r`$\frac{AM}{MB} = \frac{MN}{BC}$`,
          tip: r`Với đoạn song song phải lấy cả cạnh: $\frac{AM}{AB} = \frac{AN}{AC} = \frac{MN}{BC}$ (hệ quả định lí Thales).`,
        },
      ],
    },
    {
      slug: 'thales-dao',
      title: 'Chứng minh hai đường thẳng song song bằng định lí Thales đảo',
      description: r`Nếu một đường thẳng cắt hai cạnh của tam giác và định ra các đoạn thẳng tương ứng tỉ lệ thì đường thẳng đó song song với cạnh còn lại.`,
      examplePattern: r`Tam giác $ABC$ có $M \in AB$, $N \in AC$ với $AM = 2$, $MB = 3$, $AN = 4$, $NC = 6$. Chứng minh $MN \parallel BC$.`,
      errors: [
        {
          slug: 'vien-dan-dinh-li-thuan',
          label: 'Viện dẫn định lí Thales thuận khi đang chứng minh song song',
          wrongExample: r`Theo định lí Thales, $\frac{AM}{MB} = \frac{AN}{NC}$ nên $MN \parallel BC$`,
          tip: r`Song song là điều cần chứng minh nên dùng định lí Thales đảo: tính $\frac{2}{3} = \frac{4}{6}$ rồi suy ra $MN \parallel BC$.`,
        },
        {
          slug: 'ket-luan-khi-gan-bang',
          label: 'Kết luận song song khi hai tỉ số chỉ gần bằng nhau',
          wrongExample: r`$\frac{AM}{MB} = \frac{2}{3}$, $\frac{AN}{NC} = \frac{4}{5}$ gần bằng nhau nên $MN \parallel BC$`,
          tip: r`Hai tỉ số phải bằng nhau chính xác; kiểm tra tích chéo: $2 \cdot 5 \neq 3 \cdot 4$.`,
        },
      ],
    },
    {
      slug: 'duong-trung-binh',
      title: 'Dùng tính chất đường trung bình của tam giác',
      description: r`Đường trung bình nối trung điểm hai cạnh của tam giác thì song song với cạnh thứ ba và bằng nửa cạnh đó.`,
      examplePattern: r`Tam giác $ABC$ có $M$, $N$ lần lượt là trung điểm của $AB$, $AC$ và $BC = 10$ cm. Tính $MN$.`,
      errors: [
        {
          slug: 'bang-canh-thu-ba',
          label: 'Cho đường trung bình bằng cạnh thứ ba',
          wrongExample: r`$MN = BC = 10$ cm`,
          tip: r`Đường trung bình bằng nửa cạnh thứ ba: $MN = \frac{10}{2} = 5$ cm.`,
        },
        {
          slug: 'thieu-mot-trung-diem',
          label: 'Gọi là đường trung bình khi mới có một trung điểm',
          wrongExample: r`$M$ là trung điểm $AB$, $N \in AC$ nên $MN = \frac{BC}{2}$`,
          tip: r`Cần $N$ là trung điểm $AC$, hoặc biết $MN \parallel BC$ (khi đó $MN$ đi qua trung điểm $AC$).`,
        },
      ],
    },
    {
      slug: 'tinh-chat-phan-giac',
      title: 'Tính độ dài nhờ tính chất đường phân giác của tam giác',
      description: r`Đường phân giác $AD$ của tam giác $ABC$ chia cạnh đối diện thành hai đoạn tỉ lệ với hai cạnh kề: $\frac{DB}{DC} = \frac{AB}{AC}$.`,
      examplePattern: r`Tam giác $ABC$ có $AB = 6$ cm, $AC = 9$ cm, $BC = 10$ cm, $AD$ là đường phân giác ($D \in BC$). Tính $DB$ và $DC$.`,
      errors: [
        {
          slug: 'ti-le-nguoc',
          label: 'Ghép đoạn với cạnh không kề',
          wrongExample: r`$\frac{DB}{DC} = \frac{AC}{AB} = \frac{3}{2}$`,
          tip: r`$DB$ kề cạnh $AB$: $\frac{DB}{DC} = \frac{AB}{AC} = \frac{2}{3}$, nên $DB = 4$ cm, $DC = 6$ cm.`,
        },
        {
          slug: 'phan-giac-qua-trung-diem',
          label: 'Cho đường phân giác đi qua trung điểm cạnh đối diện',
          wrongExample: r`$DB = DC = \frac{10}{2} = 5$ cm`,
          tip: r`Chỉ trong tam giác cân tại $A$ mới vậy; dùng $\frac{DB}{DC} = \frac{AB}{AC}$ rồi dãy tỉ số bằng nhau.`,
        },
      ],
    },
    {
      slug: 'ung-dung-thuc-te',
      title: 'Ứng dụng định lí Thales để đo đạc gián tiếp',
      description: r`Dùng định lí Thales (hệ quả) để tính chiều cao, khoảng cách không đo trực tiếp được: bóng nắng, cọc tiêu, khoảng cách qua sông.`,
      examplePattern: r`Một cái cây có bóng dài $8$ m; cùng lúc, một chiếc cọc cao $1{,}5$ m có bóng dài $2$ m. Tính chiều cao của cây.`,
      errors: [
        {
          slug: 'ghep-sai-doi-tuong',
          label: 'Ghép chiều cao của vật này với bóng của vật kia',
          wrongExample: r`$\frac{h}{2} = \frac{1{,}5}{8} \Rightarrow h = 0{,}375$ m`,
          tip: r`Cùng một tỉ số: $\frac{h}{8} = \frac{1{,}5}{2}$, nên $h = 6$ m; luôn tự hỏi kết quả có hợp lí không.`,
        },
        {
          slug: 'khong-doi-cung-don-vi',
          label: 'Lập tỉ số khi các độ dài chưa cùng đơn vị',
          wrongExample: r`Cọc cao $150$ cm, bóng dài $2$ m: $\frac{h}{8} = \frac{150}{2} \Rightarrow h = 600$ m`,
          tip: r`Đổi về cùng đơn vị trước: $150$ cm $= 1{,}5$ m, nên $h = 6$ m.`,
        },
      ],
    },
  ],
}
